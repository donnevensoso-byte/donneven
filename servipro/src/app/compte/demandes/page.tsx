import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { processDue } from "@/lib/bookings";
import { formatDateTime } from "@/lib/dates";
import { euros } from "@/lib/format";
import { JobCard } from "@/components/JobCard";
import { Avatar } from "@/components/Avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { CategoryIcon } from "@/components/CategoryIcon";

export const metadata: Metadata = { title: "Mes demandes" };

export default async function MyRequestsPage() {
  const user = await requireUser("/compte/demandes");
  await processDue();
  const [jobs, bookings] = await Promise.all([
    prisma.job.findMany({
      where: { clientId: user.id, status: "OPEN" },
      include: { _count: { select: { offers: { where: { status: "PENDING" } } } } },
      orderBy: { date: "asc" },
    }),
    prisma.booking.findMany({
      where: { clientId: user.id },
      include: { job: true, provider: true },
      orderBy: { startAt: "desc" },
    }),
  ]);
  const action = bookings.filter((b) => ["PENDING_PAYMENT", "DONE_BY_PROVIDER"].includes(b.status));
  const upcoming = bookings.filter((b) => ["CONFIRMED", "DISPUTED"].includes(b.status));
  const past = bookings.filter((b) => ["COMPLETED", "CANCELLED"].includes(b.status));

  return (
    <div className="container-app max-w-4xl space-y-8 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="heading text-3xl">Mes demandes</h1>
        <Link href="/demande/nouvelle" className="btn-accent"><Plus className="h-4 w-4" />Nouvelle demande</Link>
      </div>
      {action.length > 0 && <BookingList title="À faire" items={action} highlight />}
      <section>
        <h2 className="heading mb-3 text-xl">Demandes en ligne ({jobs.length})</h2>
        <div className="space-y-2">
          {jobs.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">Aucune demande en cours.</p>}
          {jobs.map((j) => <JobCard key={j.id} job={j} />)}
        </div>
      </section>
      <BookingList title="Réservations à venir" items={upcoming} />
      <BookingList title="Historique" items={past} />
    </div>
  );
}

type B = { id: string; status: string; startAt: Date; total: number; job: { title: string; category: string }; provider: { firstName: string; lastName: string; avatarUrl: string | null } };

function BookingList({ title, items, highlight }: { title: string; items: B[]; highlight?: boolean }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="heading mb-3 text-xl">{title}</h2>
      <ul className="space-y-2">
        {items.map((b) => (
          <li key={b.id}>
            <Link href={`/reservations/${b.id}`} className={`card flex items-center gap-3 p-3 hover:bg-slate-50 ${highlight ? "border-brand-300 bg-brand-50" : ""}`}>
              <Avatar user={b.provider} size={44} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-semibold"><CategoryIcon category={b.job.category} className="h-4 w-4 text-slate-500" />{b.job.title}</p>
                <p className="text-sm text-slate-500">{b.provider.firstName} {b.provider.lastName[0]}. · {formatDateTime(b.startAt)}</p>
              </div>
              <div className="shrink-0 text-right">
                <StatusBadge status={b.status} />
                <p className="mt-1 text-sm font-semibold">{euros(b.total)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
