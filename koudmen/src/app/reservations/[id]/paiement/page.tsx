import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CreditCard, Lock, ShieldCheck, Undo2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { stripeEnabled } from "@/lib/payments";
import { formatDateTime } from "@/lib/dates";
import { euros } from "@/lib/format";
import { payBooking } from "@/app/actions/bookings";
import { PriceBreakdown } from "@/components/PriceBreakdown";
import { Avatar } from "@/components/Avatar";
import { SubmitButton } from "@/components/SubmitButton";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Paiement" };

export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/reservations/${id}/paiement`);
  const b = await prisma.booking.findUnique({ where: { id }, include: { job: true, provider: true } });
  if (!b || b.clientId !== user.id) notFound();
  if (b.status !== "PENDING_PAYMENT") redirect(`/reservations/${id}`);

  return (
    <div className="container-app max-w-xl py-8">
      <h1 className="heading text-3xl">Paiement sécurisé</h1>
      <div className="card mt-6 p-5">
        <div className="flex items-center gap-3">
          <Avatar user={b.provider} size={48} />
          <div>
            <p className="font-semibold">{b.job.title}</p>
            <p className="text-sm text-slate-500">avec {b.provider.firstName} {b.provider.lastName[0]}. · {formatDateTime(b.startAt)}</p>
          </div>
        </div>
        <div className="mt-4 border-t border-slate-100 pt-4">
          <PriceBreakdown q={b} view="client" serenity={b.clientFee === 0} />
        </div>
      </div>
      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        <li className="flex gap-2"><Lock className="h-4 w-4 shrink-0 text-brand-600" />Argent bloqué en séquestre, versé seulement après votre validation (ou 72 h sans signalement).</li>
        <li className="flex gap-2"><Undo2 className="h-4 w-4 shrink-0 text-brand-600" />Annulation gratuite jusqu&apos;à 24 h avant, frais de service compris. Prestataire absent : remboursement intégral.</li>
        <li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" />Litige tranché sous 48 h par l&apos;équipe {APP_NAME}.</li>
      </ul>
      <form action={payBooking.bind(null, b.id)} className="mt-6">
        <SubmitButton className="btn-accent w-full py-3.5 text-base" pendingLabel="Redirection…">
          <CreditCard className="h-5 w-5" />Payer {euros(b.total)}
        </SubmitButton>
      </form>
      {!stripeEnabled() && <p className="mt-3 text-center text-xs text-slate-500">Mode démo : aucun prélèvement réel, le paiement est simulé.</p>}
    </div>
  );
}
