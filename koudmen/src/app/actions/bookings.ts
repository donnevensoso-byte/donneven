"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { saveUploads } from "@/lib/uploads";
import { cancelBooking, completeBooking, markBookingPaid, markDoneByProvider } from "@/lib/bookings";
import { createCheckout, stripeEnabled } from "@/lib/payments";
import { DISPUTE_SLA_HOURS, HOUR, reviewPublishDate } from "@/lib/rules";
import type { FormState } from "@/components/FormMessage";
import { firstError, formObject } from "./_utils";
import { APP_NAME } from "@/lib/constants";

async function ownBooking(id: string, userId: string) {
  const b = await prisma.booking.findUnique({ where: { id }, include: { job: true, client: true } });
  if (!b || (b.clientId !== userId && b.providerId !== userId)) throw new Error("Réservation introuvable.");
  return b;
}

export async function payBooking(bookingId: string) {
  const user = await requireUser();
  const b = await ownBooking(bookingId, user.id);
  if (b.clientId !== user.id || b.status !== "PENDING_PAYMENT") redirect(`/reservations/${bookingId}`);
  if (stripeEnabled()) {
    const session = await createCheckout({ id: b.id, total: b.total, label: `${APP_NAME} · ${b.job.title}`, email: user.email });
    redirect(session.url!);
  }
  // Mode démo : paiement simulé
  await markBookingPaid(b.id, `demo_${Date.now()}`);
  redirect(`/reservations/${bookingId}?paiement=ok`);
}

export async function providerDone(bookingId: string) {
  const user = await requireUser();
  await markDoneByProvider(bookingId, user.id);
  revalidatePath(`/reservations/${bookingId}`);
}

export async function validateBooking(bookingId: string) {
  const user = await requireUser();
  const b = await ownBooking(bookingId, user.id);
  if (b.clientId !== user.id || !["DONE_BY_PROVIDER", "CONFIRMED"].includes(b.status)) return;
  if (b.status === "CONFIRMED" && b.startAt.getTime() > Date.now()) return;
  await completeBooking(bookingId);
  revalidatePath(`/reservations/${bookingId}`);
}

export async function cancelBookingAction(bookingId: string, _: FormState): Promise<FormState> {
  const user = await requireUser();
  try {
    const b = await ownBooking(bookingId, user.id);
    await cancelBooking(bookingId, b.clientId === user.id ? "CLIENT" : "PROVIDER", user.id);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath(`/reservations/${bookingId}`);
  return { success: "Réservation annulée." };
}

export async function sharePhone(bookingId: string) {
  const user = await requireUser();
  const b = await ownBooking(bookingId, user.id);
  if (b.clientId !== user.id) return;
  await prisma.booking.update({ where: { id: bookingId }, data: { phoneShared: !b.phoneShared } });
  if (!b.phoneShared) await notify(b.providerId, "Numéro partagé", `${user.firstName} vous a communiqué son numéro pour la mission.`, `/reservations/${bookingId}`);
  revalidatePath(`/reservations/${bookingId}`);
}

const disputeSchema = z.object({
  reason: z.enum(["NO_SHOW", "QUALITY", "INCOMPLETE", "DAMAGE", "OTHER"], { message: "Motif invalide." }),
  description: z.string().min(20, "Décrivez le problème (20 caractères minimum).").max(3000),
});

export async function openDispute(bookingId: string, _: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = disputeSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  const b = await ownBooking(bookingId, user.id);
  if (b.clientId !== user.id) return { error: "Seul le client peut ouvrir un signalement." };
  if (!["CONFIRMED", "DONE_BY_PROVIDER"].includes(b.status) || b.startAt.getTime() > Date.now()) {
    return { error: "Le signalement est possible à partir du début de la mission et jusqu'à sa validation." };
  }
  let photos: string[] = [];
  try {
    photos = await saveUploads(fd.getAll("photos"), 5);
  } catch (e) {
    return { error: (e as Error).message };
  }
  await prisma.$transaction([
    prisma.dispute.create({
      data: {
        bookingId,
        openedById: user.id,
        reason: parsed.data.reason,
        description: parsed.data.description,
        photos: photos.join(","),
        deadlineAt: new Date(Date.now() + DISPUTE_SLA_HOURS * HOUR),
      },
    }),
    prisma.booking.update({ where: { id: bookingId }, data: { status: "DISPUTED", autoReleaseAt: null } }),
  ]);
  await notify(b.providerId, "Signalement sur une mission", `Le client a signalé un problème sur « ${b.job.title} ». Le paiement est gelé : donnez votre version.`, `/reservations/${bookingId}`);
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
  for (const a of admins) await notify(a.id, "Nouveau litige", `${b.job.title} · décision attendue sous ${DISPUTE_SLA_HOURS} h`, "/admin");
  revalidatePath(`/reservations/${bookingId}`);
  return { success: `Signalement enregistré. Le paiement est gelé et notre équipe vous répond sous ${DISPUTE_SLA_HOURS} h.` };
}

export async function respondDispute(bookingId: string, _: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const text = String(fd.get("response") ?? "").trim();
  if (text.length < 10) return { error: "Votre réponse est trop courte." };
  const b = await ownBooking(bookingId, user.id);
  if (b.providerId !== user.id) return { error: "Action non autorisée." };
  await prisma.dispute.update({ where: { bookingId }, data: { providerResponse: text.slice(0, 3000) } });
  revalidatePath(`/reservations/${bookingId}`);
  return { success: `Réponse transmise à l'équipe ${APP_NAME}.` };
}

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choisissez une note.").max(5),
  punctuality: z.coerce.number().int().min(1).max(5).optional(),
  quality: z.coerce.number().int().min(1).max(5).optional(),
  comment: z.string().min(5, "Ajoutez un commentaire (5 caractères minimum).").max(1500),
});

export async function leaveReview(bookingId: string, _: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const raw = formObject(fd);
  const parsed = reviewSchema.safeParse({ ...raw, punctuality: raw.punctuality || undefined, quality: raw.quality || undefined });
  if (!parsed.success) return firstError(parsed.error);
  const b = await prisma.booking.findUnique({ where: { id: bookingId }, include: { reviews: true } });
  if (!b || (b.clientId !== user.id && b.providerId !== user.id)) return { error: "Réservation introuvable." };
  if (b.status !== "COMPLETED" || !b.completedAt) return { error: "Vous pourrez noter une fois la mission validée." };
  if (b.reviews.some((r) => r.authorId === user.id)) return { error: "Vous avez déjà laissé un avis." };

  const other = b.reviews.find((r) => r.authorId !== user.id);
  const publishedAt = reviewPublishDate(b.completedAt, Boolean(other));
  await prisma.$transaction([
    prisma.review.create({
      data: {
        bookingId,
        authorId: user.id,
        targetId: user.id === b.clientId ? b.providerId : b.clientId,
        rating: parsed.data.rating,
        punctuality: parsed.data.punctuality,
        quality: parsed.data.quality,
        comment: parsed.data.comment,
        publishedAt,
      },
    }),
    // double aveugle : le second avis publie les deux en même temps
    ...(other ? [prisma.review.update({ where: { id: other.id }, data: { publishedAt } })] : []),
  ]);
  revalidatePath(`/reservations/${bookingId}`);
  return { success: other ? "Merci ! Les deux avis sont maintenant publiés." : "Merci ! Votre avis sera publié quand l'autre partie aura noté, ou dans 14 jours au plus tard." };
}
