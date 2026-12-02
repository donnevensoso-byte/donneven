import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { processDue } from "@/lib/bookings";
import { providerStats } from "@/lib/queries";
import { canServe, communeDistanceKm } from "@/lib/guyane";
import { formatDateTime, todayLocal } from "@/lib/dates";
import { getCategory } from "@/lib/categories";
import { euros, plural, splitList } from "@/lib/format";
import { JobCard } from "@/components/JobCard";
import { Avatar } from "@/components/Avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { Stars } from "@/components/Stars";

export const metadata: Metadata = { title: "Espace prestataire" };

export default async function MissionsPage({ searchParams }: { searchParams: Promise<{ categorie?: string }> }) {
  const { categorie } = await searchParams;
  const user = await requireUser("/missions");
  if (!user.isProvider) redirect("/compte/prestataire");
  await processDue();

  const skills = await prisma.skill.findMany({ where: { userId: user.id } });
  const skillCats = skills.map((s) => s.category);
  const zone = { commune: user.commune, serviceCommunes: splitList(user.serviceCommunes), radiusKm: user.radiusKm };

  const [openJobs, myOffers, bookings, stats] = await Promise.all([
    prisma.job.findMany({
      where: {
        status: "OPEN",
        clientId: { not: user.id },
        category: categorie && skillCats.includes(categorie) ? categorie : { in: skillCats },
        date: { gte: todayLocal() },
        offers: { none: { providerId: user.id } },
      },
      include: { _count: { select: { offers: true } } },
      orderBy: { date: "asc" },
    }),
    prisma.offer.findMany({ where: { providerId: user.id, status: "PENDING", job: { status: "OPEN" } }, include: { job: true }, orderBy: { createdAt: "desc" } }),
    prisma.booking.findMany({ where: { providerId: user.id }, include: { job: true, client: true }, orderBy: { startAt: "asc" } }),
    providerStats([user.id]),
  ]);
  const nearby = openJobs
    .filter((j) => canServe(zone, j.commune))
    .map((j) => ({ job: j, distance: communeDistanceKm(user.commune, j.commune) }))
    .sort((a, b) => (a.job.invitedProviderId === user.id ? -1 : 0) - (b.job.invitedProviderId === user.id ? -1 : 0) || (a.distance ?? 0) - (b.distance ?? 0));

  const s = stats.get(user.id)!;
  const monthStart = new Date(`${todayLocal().slice(0, 8)}01T00:00:00-03:00`);
  const earnedMonth = bookings.filter((b) => b.status === "COMPLETED" && b.payoutAt && b.payoutAt >= monthStart).reduce((t, b) => t + b.providerPayout, 0);
  const escrow = bookings.filter((b) => ["CONFIRMED", "DONE_BY_PROVIDER", "DISPUTED"].includes(b.status)).reduce((t, b) => t + b.providerPayout, 0);
  const upcoming = bookings.filter((b) => ["PENDING_PAYMENT", "CONFIRMED", "DONE_BY_PROVIDER", "DISPUTED"].includes(b.status));
  const past = bookings.filter((b) => ["COMPLETED", "CANCELLED"].includes(b.status)).reverse().slice(0, 10);

  return (
    <div className="container-app space-y-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Espace prestataire</p>
          <h1 className="heading text-3xl">Bonjour {user.firstName}</h1>
        </div>
        <Link href="/compte/prestataire" className="btn-outline">Mes services et tarifs</Link>
      </div>

      {(user.idStatus !== "VERIFIED" || user.bankStatus !== "VERIFIED") && (
        <Link href="/compte" className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            {user.idStatus === "NONE" ? "Ajoutez votre pièce d'identité pour pouvoir faire des offres." : user.bankStatus !== "VERIFIED" ? "Ajoutez votre IBAN pour recevoir vos paiements." : "Vérification en cours."} Les profils vérifiés reçoivent 3 fois plus de réponses.
          </span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Gagné ce mois-ci" value={euros(earnedMonth)} />
        <Kpi label="En séquestre (à venir)" value={euros(escrow)} icon />
        <div className="card p-4"><p className="text-xs text-slate-500">Note moyenne</p><div className="mt-1"><Stars value={s.rating} count={s.reviews} size="md" /></div></div>
        <Kpi label="Fiabilité" value={s.reliability === null ? "—" : `${s.reliability} %`} sub={`${plural(s.done, "mission réalisée", "missions réalisées")}`} />
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="heading text-xl">Missions près de chez vous ({nearby.length})</h2>
          <div className="flex flex-wrap gap-1.5">
            <Link href="/missions" className={`chip ${!categorie ? "bg-brand-600 text-white" : ""}`}>Toutes</Link>
            {skillCats.map((c) => (
              <Link key={c} href={`/missions?categorie=${c}`} className={`chip ${categorie === c ? "bg-brand-600 text-white" : ""}`}>{getCategory(c)?.name}</Link>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {nearby.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">Aucune nouvelle mission dans votre zone pour le moment. Élargissez votre rayon ou ajoutez des services.</p>}
          {nearby.map(({ job, distance }) => (
            <div key={job.id} className="relative">
              {job.invitedProviderId === user.id && <span className="chip absolute -top-2 right-3 z-10 bg-alerte-500 text-white">Demande directe</span>}
              <JobCard job={job} distance={distance} />
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className="heading mb-3 text-xl">Mes missions</h2>
          <ul className="space-y-2">
            {upcoming.length === 0 && <li className="card p-6 text-center text-sm text-slate-500">Aucune mission à venir.</li>}
            {upcoming.map((b) => (
              <li key={b.id}>
                <Link href={`/reservations/${b.id}`} className="card flex items-center gap-3 p-3 hover:bg-slate-50">
                  <Avatar user={b.client} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{b.job.title}</p>
                    <p className="text-xs text-slate-500">{b.client.firstName} · {b.job.commune} · {formatDateTime(b.startAt)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusBadge status={b.status} />
                    <p className="mt-1 text-sm font-semibold text-brand-700">{euros(b.providerPayout)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="min-w-0">
          <h2 className="heading mb-3 text-xl">Offres en attente ({myOffers.length})</h2>
          <ul className="space-y-2">
            {myOffers.length === 0 && <li className="card p-6 text-center text-sm text-slate-500">Aucune offre en attente.</li>}
            {myOffers.map((o) => (
              <li key={o.id}>
                <Link href={`/demandes/${o.jobId}`} className="card flex items-center justify-between gap-3 p-3 hover:bg-slate-50">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{o.job.title}</p>
                    <p className="text-xs text-slate-500">{o.job.commune} · {euros(o.hourlyRate)}/h</p>
                  </div>
                  <StatusBadge status={o.status} kind="offer" />
                </Link>
              </li>
            ))}
          </ul>
          {past.length > 0 && (
            <>
              <h2 className="heading mb-3 mt-8 text-xl">Historique</h2>
              <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white text-sm">
                {past.map((b) => (
                  <li key={b.id}>
                    <Link href={`/reservations/${b.id}`} className="flex justify-between gap-3 px-4 py-2.5 hover:bg-slate-50">
                      <span className="truncate">{b.job.title}</span>
                      <span className={b.status === "COMPLETED" ? "font-semibold text-brand-700" : "text-slate-400"}>{b.status === "COMPLETED" ? euros(b.providerPayout) : "Annulée"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon?: boolean }) {
  return (
    <div className="card p-4">
      <p className="flex items-center gap-1 text-xs text-slate-500">{icon && <Wallet className="h-3.5 w-3.5" />}{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
