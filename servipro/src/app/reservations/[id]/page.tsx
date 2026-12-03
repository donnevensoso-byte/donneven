import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Check, ChevronRight, Clock, Lock, MapPin, MessageCircle, Phone, PhoneOff, Scale } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { processDue } from "@/lib/bookings";
import { getCategory } from "@/lib/categories";
import { formatDuration } from "@/lib/estimate";
import { formatDateTime, formatShort } from "@/lib/dates";
import { euros } from "@/lib/format";
import { cancelOutcome, DISPUTE_SLA_HOURS } from "@/lib/rules";
import { providerDone, sharePhone, validateBooking } from "@/app/actions/bookings";
import { Avatar } from "@/components/Avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { StarRow } from "@/components/Stars";
import { CategoryBadge } from "@/components/CategoryIcon";
import { PriceBreakdown } from "@/components/PriceBreakdown";
import { SubmitButton } from "@/components/SubmitButton";
import { CancelForm, DisputeForm, DisputeResponseForm, ReviewForm } from "@/components/forms/BookingForms";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Réservation" };

const REASONS: Record<string, string> = {
  NO_SHOW: "Prestataire absent",
  INCOMPLETE: "Travail incomplet",
  QUALITY: "Travail mal fait",
  DAMAGE: "Casse ou dégât",
  OTHER: "Autre problème",
};

export default async function BookingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ paiement?: string }> }) {
  const { id } = await params;
  const { paiement } = await searchParams;
  const user = await requireUser(`/reservations/${id}`);
  await processDue();
  const b = await prisma.booking.findUnique({
    where: { id },
    include: { job: true, client: true, provider: true, reviews: true, dispute: true },
  });
  if (!b || (b.clientId !== user.id && b.providerId !== user.id && user.role !== "ADMIN")) notFound();

  const isClient = b.clientId === user.id;
  const isProvider = b.providerId === user.id;
  const other = isClient ? b.provider : b.client;
  const paid = Boolean(b.paidAt);
  const started = b.startAt.getTime() <= Date.now();
  const now = new Date();
  const myReview = b.reviews.find((r) => r.authorId === user.id);
  const theirReview = b.reviews.find((r) => r.authorId !== user.id && r.publishedAt <= now);
  const outcome = cancelOutcome(isClient ? "CLIENT" : "PROVIDER", b);
  const category = getCategory(b.job.category);

  const steps = [
    { label: "Offre acceptée", done: true },
    { label: "Payée (séquestre)", done: paid },
    { label: "Mission réalisée", done: Boolean(b.providerDoneAt) || b.status === "COMPLETED" },
    { label: "Validée, prestataire payé", done: b.status === "COMPLETED" },
  ];

  return (
    <div className="container-app grid gap-8 py-8 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-6">
        {paiement === "ok" && (
          <div className="rounded-[var(--radius-carte)] bg-carbon p-4 text-white">
            <p className="font-semibold">Paiement reçu</p>
            <p className="text-sm text-white/75">Votre argent est en séquestre : {b.provider.firstName} ne sera payé qu&apos;après votre validation.</p>
          </div>
        )}
        <div className="flex items-start gap-4">
          <CategoryBadge category={b.job.category} size={56} />
          <div>
            <p className="text-sm text-fumee">{category?.name} · réservation n° {b.id.slice(-6).toUpperCase()}</p>
            <h1 className="heading text-2xl sm:text-3xl">{b.job.title}</h1>
            <div className="mt-2"><StatusBadge status={b.status} /></div>
          </div>
        </div>

        {b.status !== "CANCELLED" && (
          <ol className="grid grid-cols-4 gap-2">
            {steps.map((s) => (
              <li key={s.label} className="text-center">
                <span className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full ${s.done ? "bg-carbon text-white" : "bg-brume text-fumee"}`}>
                  <Check className="h-4 w-4" />
                </span>
                <span className="mt-1 block text-[11px] leading-tight text-graphite">{s.label}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="card grid gap-3 p-4 text-sm sm:grid-cols-2">
          <p className="flex gap-2"><CalendarDays className="h-4 w-4 text-vert-texte" />{formatDateTime(b.startAt)}</p>
          <p className="flex gap-2"><Clock className="h-4 w-4 text-vert-texte" />{formatDuration(b.minutes)}</p>
          <p className="flex gap-2 sm:col-span-2">
            <MapPin className="h-4 w-4 shrink-0 text-vert-texte" />
            {isClient || paid ? b.job.address : <span className="inline-flex items-center gap-1 text-fumee"><Lock className="h-3.5 w-3.5" />{b.job.commune} · adresse visible après paiement</span>}
          </p>
        </div>

        {/* Actions selon l'étape */}
        {b.status === "PENDING_PAYMENT" && isClient && (
          <div className="card space-y-3 p-4">
            <h2 className="font-semibold">Dernière étape : le paiement</h2>
            <p className="text-sm text-graphite">Le créneau n&apos;est bloqué qu&apos;après paiement. L&apos;argent reste en séquestre jusqu&apos;à votre validation.</p>
            <Link href={`/reservations/${b.id}/paiement`} className="btn-accent w-full py-3">Payer {euros(b.total)}</Link>
          </div>
        )}
        {b.status === "PENDING_PAYMENT" && isProvider && (
          <p className="card p-4 text-sm text-graphite">Votre offre est acceptée, le client doit encore payer. Vous serez prévenu dès que la mission est confirmée.</p>
        )}

        {b.status === "CONFIRMED" && isProvider && (
          <div className="card space-y-3 p-4">
            <h2 className="font-semibold">Le jour J</h2>
            <p className="text-sm text-graphite">Une fois le travail terminé, déclarez-le : le client aura 72 h pour valider. Sans réponse de sa part, vous êtes payé automatiquement.</p>
            <form action={providerDone.bind(null, b.id)}>
              <SubmitButton className="btn-primary w-full" disabled={!started} pendingLabel="…">{started ? "J'ai terminé la mission" : "Disponible dès le début de la mission"}</SubmitButton>
            </form>
          </div>
        )}

        {((b.status === "DONE_BY_PROVIDER") || (b.status === "CONFIRMED" && started)) && isClient && (
          <div className="card space-y-3 p-4">
            <h2 className="font-semibold">{b.status === "DONE_BY_PROVIDER" ? `${b.provider.firstName} indique que la mission est terminée` : "La mission a commencé"}</h2>
            {b.autoReleaseAt && (
              <p className="text-sm text-graphite">Sans action de votre part, le paiement sera versé le <strong>{formatDateTime(b.autoReleaseAt)}</strong>.</p>
            )}
            <form action={validateBooking.bind(null, b.id)}>
              <SubmitButton className="btn-primary w-full py-3" pendingLabel="…">Tout est bon, je valide</SubmitButton>
            </form>
            <details className="depliant rounded-xl border border-brume p-3">
              <summary className="flex cursor-pointer items-center gap-1 text-sm font-semibold text-alerte-600"><ChevronRight className="chevron h-4 w-4 shrink-0" aria-hidden />Signaler un problème</summary>
              <div className="mt-3"><DisputeForm bookingId={b.id} /></div>
            </details>
          </div>
        )}

        {b.status === "DISPUTED" && b.dispute && (
          <div className="card space-y-3 border-alerte-100 p-4">
            <h2 className="flex items-center gap-2 font-semibold text-alerte-700"><Scale className="h-5 w-5" />Litige en cours : {REASONS[b.dispute.reason]}</h2>
            <p className="text-sm text-graphite">Paiement gelé. Décision de l&apos;équipe {APP_NAME} au plus tard le <strong>{formatDateTime(b.dispute.deadlineAt)}</strong> ({DISPUTE_SLA_HOURS} h).</p>
            <blockquote className="rounded-xl bg-voile p-3 text-sm"><span className="font-semibold">Client :</span> {b.dispute.description}</blockquote>
            {b.dispute.providerResponse && <blockquote className="rounded-xl bg-voile p-3 text-sm"><span className="font-semibold">Prestataire :</span> {b.dispute.providerResponse}</blockquote>}
            {isProvider && !b.dispute.providerResponse && <DisputeResponseForm bookingId={b.id} />}
          </div>
        )}
        {b.dispute?.status === "RESOLVED" && (
          <div className="card p-4 text-sm">
            <h2 className="font-semibold">Litige résolu le {formatShort(b.dispute.resolvedAt!)}</h2>
            <p className="mt-1 text-graphite">
              {b.dispute.resolution === "RELEASE" ? "Paiement versé au prestataire." : `Remboursement de ${euros(b.dispute.refundAmount)} au client.`}
              {b.dispute.adminNote && ` ${b.dispute.adminNote}`}
            </p>
          </div>
        )}

        {b.status === "CANCELLED" && (
          <div className="card p-4 text-sm">
            <h2 className="font-semibold">Réservation annulée {b.cancelledBy === "PROVIDER" ? "par le prestataire" : b.cancelledBy === "CLIENT" ? "par le client" : ""}</h2>
            {b.refundAmount > 0 && <p className="mt-1 text-graphite">Remboursement : {euros(b.refundAmount)} (frais de service compris).</p>}
            {b.compensation > 0 && <p className="text-graphite">Dédommagement du prestataire : {euros(b.compensation)}.</p>}
            {b.cancelledBy === "PROVIDER" && isClient && <Link href={`/demandes/${b.jobId}`} className="btn-primary mt-3">Voir les autres offres</Link>}
          </div>
        )}

        {b.status === "COMPLETED" && (
          <div className="card space-y-4 p-4">
            <h2 className="font-semibold">Avis</h2>
            {myReview ? (
              <div className="text-sm">
                <p className="text-fumee">Votre avis {myReview.publishedAt > now ? `(publié au plus tard le ${formatShort(myReview.publishedAt)})` : "(publié)"}</p>
                <StarRow value={myReview.rating} />
                <p className="mt-1">{myReview.comment}</p>
              </div>
            ) : (
              <ReviewForm bookingId={b.id} asClient={isClient} />
            )}
            {theirReview ? (
              <div className="border-t border-brume pt-3 text-sm">
                <p className="text-fumee">Avis de {other.firstName}</p>
                <StarRow value={theirReview.rating} />
                <p className="mt-1">{theirReview.comment}</p>
              </div>
            ) : (
              <p className="border-t border-brume pt-3 text-xs text-fumee">L&apos;avis de {other.firstName} s&apos;affichera quand vous aurez tous les deux noté.</p>
            )}
          </div>
        )}

        {b.status === "CONFIRMED" || b.status === "PENDING_PAYMENT" ? (
          <CancelForm
            bookingId={b.id}
            summary={
              !paid
                ? "La réservation sera annulée sans frais."
                : outcome.allowed
                  ? isProvider
                    ? `Le client sera remboursé à 100 % (${euros(outcome.refund)}) et sa demande remise en ligne. Les annulations répétées font baisser votre fiabilité.`
                    : outcome.providerCompensation > 0
                      ? `Moins de 24 h avant : ${euros(outcome.providerCompensation)} dédommagent le prestataire, vous êtes remboursé de ${euros(outcome.refund)}.`
                      : `Plus de 24 h avant : remboursement intégral de ${euros(outcome.refund)}, frais de service compris.`
                  : outcome.reason ?? ""
            }
          />
        ) : null}
      </div>

      <aside className="space-y-4">
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-fumee">{isClient ? "Votre prestataire" : "Votre client"}</p>
          <div className="mt-2 flex items-center gap-3">
            <Avatar user={other} size={48} />
            <div>
              <Link href={isClient ? `/prestataires/${other.id}` : "#"} className="font-semibold hover:underline">{other.firstName} {other.lastName}</Link>
              <p className="text-xs text-fumee">{other.commune}</p>
            </div>
          </div>
          <div className="mt-3 space-y-2 text-sm">
            <Link href={`/messages/${b.offerId}`} className="btn-outline w-full"><MessageCircle className="h-4 w-4" />Messagerie</Link>
            {isClient && paid && b.provider.phone && (
              <a href={`tel:${b.provider.phone.replace(/\s/g, "")}`} className="btn-outline w-full"><Phone className="h-4 w-4" />{b.provider.phone}</a>
            )}
            {isProvider && paid && (b.phoneShared && b.client.phone ? (
              <a href={`tel:${b.client.phone.replace(/\s/g, "")}`} className="btn-outline w-full"><Phone className="h-4 w-4" />{b.client.phone}</a>
            ) : (
              <p className="flex items-center gap-2 text-xs text-fumee"><PhoneOff className="h-4 w-4" />Le client n&apos;a pas partagé son numéro : utilisez la messagerie.</p>
            ))}
            {isClient && paid && ["CONFIRMED", "DONE_BY_PROVIDER"].includes(b.status) && (
              <form action={sharePhone.bind(null, b.id)}>
                <button className="w-full text-left text-xs text-vert-texte underline">
                  {b.phoneShared ? "Ne plus partager mon numéro" : "Partager mon numéro avec le prestataire pour cette mission"}
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="card p-4">
          <h2 className="mb-3 font-semibold">Détail du prix</h2>
          <PriceBreakdown q={b} view={isClient ? "client" : "provider"} serenity={isClient && b.clientFee === 0} />
          {isProvider && b.payoutAt && <p className="mt-3 rounded-lg bg-voile p-2 text-sm text-carbon">Versé le {formatShort(b.payoutAt)} sur votre compte bancaire.</p>}
        </div>
      </aside>
    </div>
  );
}
