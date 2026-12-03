import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronRight, Clock, Lock, MapPin, MessageCircle, Repeat, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { hasSerenity, processDue } from "@/lib/bookings";
import { providerStats } from "@/lib/queries";
import { describeAnswers, getCategory, normalizeAnswers, subcategoryName } from "@/lib/categories";
import { formatDuration } from "@/lib/estimate";
import { formatDay, formatShort, recurrenceLabel, slotLabel, timeAgo } from "@/lib/dates";
import { quote, suggestedTravelFee } from "@/lib/pricing";
import { canServe, communeDistanceKm } from "@/lib/guyane";
import { euros, plural, splitList } from "@/lib/format";
import { acceptOffer, cancelJob, declineOffer, withdrawOffer } from "@/app/actions/jobs";
import { CategoryBadge } from "@/components/CategoryIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { Avatar } from "@/components/Avatar";
import { Stars } from "@/components/Stars";
import { ReliabilityChip, VerifiedBadge } from "@/components/Badges";
import { PriceBreakdown } from "@/components/PriceBreakdown";
import { OfferForm } from "@/components/forms/OfferForm";
import { SubmitButton } from "@/components/SubmitButton";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Demande" };

export default async function JobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ publiee?: string }> }) {
  const { id } = await params;
  const { publiee } = await searchParams;
  await processDue();
  const [user, job] = await Promise.all([
    getCurrentUser(),
    prisma.job.findUnique({
      where: { id },
      include: {
        client: true,
        offers: { include: { provider: { include: { skills: true } }, _count: { select: { messages: true } } }, orderBy: { createdAt: "asc" } },
        bookings: { where: { status: { not: "CANCELLED" } } },
      },
    }),
  ]);
  if (!job) notFound();
  const category = getCategory(job.category)!;
  const isOwner = user?.id === job.clientId;
  const answers = normalizeAnswers(category, JSON.parse(job.answers || "{}"));
  const activeBooking = job.bookings[0];
  const photos = splitList(job.photos);

  const visibleOffers = isOwner ? job.offers.filter((o) => o.status === "PENDING" || o.status === "ACCEPTED") : [];
  const stats = await providerStats(visibleOffers.map((o) => o.providerId));
  const serenity = isOwner && user ? hasSerenity(user) : false;

  const myOffer = user && !isOwner ? job.offers.find((o) => o.providerId === user.id) : undefined;
  const mySkill = user?.isProvider ? await prisma.skill.findUnique({ where: { userId_category: { userId: user.id, category: job.category } } }) : null;
  const distance = user && !isOwner ? communeDistanceKm(user.commune, job.commune) : null;
  const serves = user?.isProvider ? canServe({ commune: user.commune, serviceCommunes: splitList(user.serviceCommunes), radiusKm: user.radiusKm }, job.commune) : false;
  const indicative = Math.round((category.suggestedHourly * job.estimatedMinutes) / 60);

  return (
    <div className="container-app grid gap-8 py-8 lg:grid-cols-[1fr_400px]">
      <div className="min-w-0 space-y-6">
        {publiee && (
          <div className="rounded-[var(--radius-carte)] bg-carbon p-4 text-white">
            <p className="font-semibold">Demande publiée</p>
            <p className="text-sm text-white/75">Les prestataires de votre secteur sont prévenus. Vous recevrez une notification à chaque offre.</p>
          </div>
        )}
        <div className="flex items-start gap-4">
          <CategoryBadge category={job.category} size={56} />
          <div className="min-w-0">
            <p className="text-sm text-fumee">{category.name} · {subcategoryName(job.category, job.subcategory)}</p>
            <h1 className="heading text-2xl sm:text-3xl">{job.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={job.status} kind="job" />
              <span className="text-xs text-fumee">Publiée {timeAgo(job.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="card grid gap-3 p-4 text-sm sm:grid-cols-2">
          <Info Icon={MapPin} label="Commune" value={`${job.commune}${distance ? ` · à ${distance} km de vous` : ""}`} />
          <Info Icon={CalendarDays} label="Date" value={`${formatDay(job.date)} · ${slotLabel(job.timeSlot)}`} />
          <Info Icon={Clock} label="Durée estimée" value={`${formatDuration(job.estimatedMinutes)}${job.helpers > 1 ? ` · ${job.helpers} personnes` : ""}`} />
          {job.recurrence !== "NONE" ? <Info Icon={Repeat} label="Fréquence" value={recurrenceLabel(job.recurrence)} /> : <Info Icon={Users} label="Budget indicatif" value={`${euros(indicative)} (tarif conseillé)`} />}
        </div>

        <section>
          <h2 className="font-semibold">Description</h2>
          <p className="mt-1 whitespace-pre-line text-ardoise">{job.description}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {describeAnswers(category, answers).map((a) => <li key={a} className="chip">{a}</li>)}
          </ul>
          {photos.length > 0 && (
            <div className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain">
              {photos.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p} src={p} alt="Photo de la demande" className="h-28 w-36 shrink-0 snap-start rounded-xl object-cover" />
              ))}
            </div>
          )}
          {isOwner || activeBooking?.providerId === user?.id ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-graphite"><Lock className="h-4 w-4" />{isOwner ? `Adresse : ${job.address} (privée)` : `Adresse : ${job.address}`}</p>
          ) : (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fumee"><Lock className="h-3.5 w-3.5" />Adresse précise communiquée au prestataire après paiement.</p>
          )}
        </section>

        {/* Vue client : comparer les offres */}
        {isOwner && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="heading text-xl">Offres reçues ({visibleOffers.length})</h2>
              {job.status === "OPEN" && (
                <form action={cancelJob.bind(null, job.id)}>
                  <button className="text-sm text-alerte-600 hover:underline">Retirer la demande</button>
                </form>
              )}
            </div>
            {activeBooking && (
              <Link href={`/reservations/${activeBooking.id}`} className="block rounded-2xl bg-voile p-4 text-sm text-ardoise">
                Réservation {activeBooking.status === "PENDING_PAYMENT" ? "en attente de paiement" : "en cours"} → <strong>voir la réservation</strong>
              </Link>
            )}
            {visibleOffers.length === 0 && (
              <p className="card p-6 text-center text-sm text-fumee">Pas encore d&apos;offre. Les prestataires répondent en général en quelques heures.</p>
            )}
            {visibleOffers.map((o) => {
              const s = stats.get(o.providerId)!;
              const q = quote({ hourlyRate: o.hourlyRate, minutes: o.minutes, travelFee: o.travelFee, materialsFee: o.materialsFee, serenity, taxCreditEligible: category.sap && o.provider.sapDeclared });
              return (
                <article key={o.id} className="card p-4">
                  <div className="flex flex-wrap items-start gap-3">
                    <Link href={`/prestataires/${o.providerId}`} className="shrink-0"><Avatar user={o.provider} size={52} /></Link>
                    <div className="min-w-[9rem] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/prestataires/${o.providerId}`} className="font-semibold hover:underline">{o.provider.firstName} {o.provider.lastName[0]}.</Link>
                        <Stars value={s.rating} count={s.reviews} />
                        {o.status === "ACCEPTED" && <StatusBadge status="ACCEPTED" kind="offer" />}
                      </div>
                      <p className="text-xs text-fumee">{o.provider.commune} · {plural(s.done, "mission")} · offre {timeAgo(o.createdAt)}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <VerifiedBadge user={o.provider} />
                        <ReliabilityChip value={s.reliability} />
                      </div>
                    </div>
                    <div className="ml-auto shrink-0 text-right">
                      <p className="whitespace-nowrap font-display text-2xl font-bold tabular-nums">{euros(q.total)}</p>
                      <p className="text-xs text-fumee">tout compris</p>
                      {q.taxCredit > 0 && <p className="whitespace-nowrap text-xs font-semibold text-vert-texte">{euros(q.netCost)} après crédit d&apos;impôt</p>}
                    </div>
                  </div>
                  <p className="mt-3 rounded-xl bg-voile p-3 text-sm text-ardoise">{o.message}</p>
                  <details className="depliant mt-2 text-sm">
                    <summary className="inline-flex cursor-pointer items-center gap-1 text-vert-texte"><ChevronRight className="chevron h-4 w-4 shrink-0" aria-hidden />Détail du prix</summary>
                    <div className="mt-2"><PriceBreakdown q={{ ...q, hourlyRate: o.hourlyRate, minutes: o.minutes }} view="client" serenity={serenity} /></div>
                  </details>
                  {job.status === "OPEN" && o.status === "PENDING" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <form action={acceptOffer.bind(null, o.id)}>
                        <SubmitButton className="btn-primary" pendingLabel="…">Accepter et payer</SubmitButton>
                      </form>
                      <Link href={`/messages/${o.id}`} className="btn-outline"><MessageCircle className="h-4 w-4" />Discuter{o._count.messages ? ` (${o._count.messages})` : ""}</Link>
                      <form action={declineOffer.bind(null, o.id)}>
                        <button className="btn-ghost">Décliner</button>
                      </form>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* Colonne latérale */}
      <aside className="space-y-4">
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-fumee">Demandeur</p>
          <div className="mt-2 flex items-center gap-3">
            <Avatar user={job.client} size={44} />
            <div>
              <p className="font-semibold">{job.client.firstName} {job.client.lastName[0]}.</p>
              <p className="text-xs text-fumee">Membre depuis {formatShort(job.client.createdAt)}</p>
            </div>
          </div>
          <div className="mt-2"><VerifiedBadge user={job.client} /></div>
        </div>

        {!isOwner && (
          <div className="card p-4">
            {!user ? (
              <>
                <h2 className="font-semibold">Vous êtes prestataire ?</h2>
                <p className="mt-1 text-sm text-graphite">Connectez-vous pour faire une offre sur cette mission.</p>
                <Link href={`/connexion?suite=/demandes/${job.id}`} className="btn-primary mt-3 w-full">Se connecter</Link>
              </>
            ) : !user.isProvider ? (
              <>
                <h2 className="font-semibold">Proposer vos services</h2>
                <p className="mt-1 text-sm text-graphite">Activez votre profil prestataire pour répondre aux demandes.</p>
                <Link href="/compte/prestataire" className="btn-primary mt-3 w-full">Devenir prestataire</Link>
              </>
            ) : activeBooking?.providerId === user.id ? (
              <>
                <h2 className="font-semibold">Mission confiée</h2>
                <Link href={`/reservations/${activeBooking.id}`} className="btn-primary mt-3 w-full">Voir la réservation</Link>
              </>
            ) : job.status !== "OPEN" ? (
              <p className="text-sm text-graphite">Cette demande n&apos;accepte plus d&apos;offres.</p>
            ) : !serves && !myOffer ? (
              <p className="text-sm text-graphite">Cette commune est hors de votre zone d&apos;intervention. Modifiez votre zone dans « Mes services ».</p>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-semibold">{myOffer ? "Votre offre" : "Faire une offre"}</h2>
                  {myOffer && <StatusBadge status={myOffer.status} kind="offer" />}
                </div>
                <OfferForm
                  jobId={job.id}
                  defaultRate={mySkill?.hourlyRate ?? category.suggestedHourly}
                  defaultMinutes={job.estimatedMinutes}
                  suggestedTravel={suggestedTravelFee(distance)}
                  minHourly={category.minHourly}
                  existing={myOffer && myOffer.status !== "WITHDRAWN" ? myOffer : undefined}
                />
                {myOffer && (
                  <div className="mt-3 flex gap-2">
                    <Link href={`/messages/${myOffer.id}`} className="btn-outline flex-1"><MessageCircle className="h-4 w-4" />Messagerie</Link>
                    {myOffer.status === "PENDING" && (
                      <form action={withdrawOffer.bind(null, myOffer.id)}>
                        <button className="btn-ghost">Retirer</button>
                      </form>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
        <div className="rounded-2xl bg-voile p-4 text-sm text-carbon">
          <p className="font-semibold">Protégé par {APP_NAME}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            <li>Paiement en séquestre jusqu&apos;à validation</li>
            <li>Coordonnées masquées dans la messagerie</li>
            <li>Litige tranché sous 48 h</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

function Info({ Icon, label, value }: { Icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-vert-texte" />
      <div>
        <p className="text-xs text-fumee">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
