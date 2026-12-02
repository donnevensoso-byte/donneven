"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { refund } from "@/lib/payments";
import { euros } from "@/lib/format";
import type { FormState } from "@/components/FormMessage";
import { firstError, formObject } from "./_utils";

const FIELDS = { id: "idStatus", address: "addressStatus", bank: "bankStatus" } as const;

export async function setVerification(userId: string, field: keyof typeof FIELDS, status: "VERIFIED" | "REJECTED") {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { [FIELDS[field]]: status } });
  const label = { id: "Pièce d'identité", address: "Justificatif de domicile", bank: "IBAN" }[field];
  await notify(userId, status === "VERIFIED" ? `${label} vérifié ✅` : `${label} refusé`, status === "VERIFIED" ? "Merci ! Votre profil gagne en confiance." : "Le document est illisible ou non conforme : merci d'en envoyer un nouveau.", "/compte");
  revalidatePath("/admin");
}

export async function setSuspended(userId: string, suspended: boolean) {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { suspended } });
  revalidatePath("/admin");
}

const resolveSchema = z.object({
  resolution: z.enum(["REFUND_FULL", "REFUND_PARTIAL", "RELEASE"]),
  partial: z.string().optional(),
  note: z.string().max(1000).optional(),
  noShow: z.string().optional(),
});

/** Décision sur un litige : remboursement total, partiel, ou versement au prestataire. */
export async function resolveDispute(disputeId: string, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = resolveSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  const d = await prisma.dispute.findUnique({ where: { id: disputeId }, include: { booking: { include: { job: true } } } });
  if (!d || d.status !== "OPEN") return { error: "Litige introuvable ou déjà traité." };
  const b = d.booking;

  let refundAmount = 0;
  if (parsed.data.resolution === "REFUND_FULL") refundAmount = b.total;
  if (parsed.data.resolution === "REFUND_PARTIAL") {
    refundAmount = Math.round(Number((parsed.data.partial ?? "").replace(",", ".")) * 100);
    if (!Number.isFinite(refundAmount) || refundAmount <= 0 || refundAmount >= b.total) return { error: `Montant partiel invalide (entre 0 et ${euros(b.total)}).` };
  }
  const now = new Date();
  const payout = parsed.data.resolution === "REFUND_FULL" ? 0 : Math.max(0, b.providerPayout - Math.max(0, refundAmount - b.clientFee));

  await refund(b.paymentRef, refundAmount);
  await prisma.$transaction([
    prisma.dispute.update({
      where: { id: d.id },
      data: { status: "RESOLVED", resolution: parsed.data.resolution, refundAmount, adminNote: parsed.data.note || null, resolvedAt: now },
    }),
    prisma.booking.update({
      where: { id: b.id },
      data:
        parsed.data.resolution === "REFUND_FULL"
          ? { status: "CANCELLED", cancelledAt: now, cancelledBy: "ADMIN", refundAmount, noShow: parsed.data.noShow === "on" }
          : { status: "COMPLETED", completedAt: now, payoutAt: now, refundAmount, providerPayout: payout },
    }),
    prisma.job.update({ where: { id: b.jobId }, data: { status: parsed.data.resolution === "REFUND_FULL" ? "CANCELLED" : "DONE" } }),
  ]);
  const summary =
    parsed.data.resolution === "RELEASE" ? "Le paiement est versé au prestataire." : `Le client est remboursé de ${euros(refundAmount)}.`;
  await notify(b.clientId, "Décision sur votre signalement", `${summary} ${parsed.data.note ?? ""}`.trim(), `/reservations/${b.id}`);
  await notify(b.providerId, "Décision sur le litige", `${summary}${payout ? ` Vous recevez ${euros(payout)}.` : ""} ${parsed.data.note ?? ""}`.trim(), `/reservations/${b.id}`);
  revalidatePath("/admin");
  return { success: "Décision enregistrée et notifiée aux deux parties." };
}
