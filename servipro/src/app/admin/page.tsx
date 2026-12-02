import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { processDue } from "@/lib/bookings";
import { formatDateTime, timeAgo } from "@/lib/dates";
import { euros, plural } from "@/lib/format";
import { setSuspended, setVerification } from "@/app/actions/admin";
import { Avatar } from "@/components/Avatar";
import { ResolveDisputeForm } from "@/components/forms/ResolveDisputeForm";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Administration" };

const REASONS: Record<string, string> = { NO_SHOW: "Absence", INCOMPLETE: "Incomplet", QUALITY: "Qualité", DAMAGE: "Casse", OTHER: "Autre" };

export default async function AdminPage() {
  await requireAdmin();
  await processDue();
  const [members, providers, openJobs, completed, disputes, pendingUsers, latestUsers] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isProvider: true } }),
    prisma.job.count({ where: { status: "OPEN" } }),
    prisma.booking.aggregate({ where: { status: "COMPLETED" }, _sum: { total: true, clientFee: true, commission: true }, _count: true }),
    prisma.dispute.findMany({ where: { status: "OPEN" }, include: { booking: { include: { job: true, client: true, provider: true } } }, orderBy: { deadlineAt: "asc" } }),
    prisma.user.findMany({ where: { OR: [{ idStatus: "PENDING" }, { addressStatus: "PENDING" }, { bankStatus: "PENDING" }] }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  const escrow = await prisma.booking.aggregate({ where: { status: { in: ["CONFIRMED", "DONE_BY_PROVIDER", "DISPUTED"] } }, _sum: { total: true } });
  const revenue = (completed._sum.clientFee ?? 0) + (completed._sum.commission ?? 0);

  return (
    <div className="container-app space-y-8 py-8">
      <h1 className="heading text-3xl">Administration</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Kpi label="Membres" value={String(members)} />
        <Kpi label="Prestataires" value={String(providers)} />
        <Kpi label="Demandes en ligne" value={String(openJobs)} />
        <Kpi label="Volume d'affaires" value={euros(completed._sum.total ?? 0)} sub={plural(completed._count, "mission")} />
        <Kpi label="En séquestre" value={euros(escrow._sum.total ?? 0)} />
        <Kpi label={`Revenu ${APP_NAME}`} value={euros(revenue)} sub="frais + commissions" />
      </div>

      <section>
        <h2 className="heading mb-3 text-xl">Litiges à trancher ({disputes.length})</h2>
        <div className="space-y-3">
          {disputes.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">Aucun litige ouvert.</p>}
          {disputes.map((d) => {
            const late = d.deadlineAt < new Date();
            return (
              <article key={d.id} className="card space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link href={`/reservations/${d.bookingId}`} className="font-semibold hover:underline">{d.booking.job.title}</Link>
                    <p className="text-xs text-slate-500">
                      {d.booking.client.firstName} {d.booking.client.lastName} → {d.booking.provider.firstName} {d.booking.provider.lastName} · {euros(d.booking.total)} payés · ouvert {timeAgo(d.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="chip bg-red-50 text-red-700">{REASONS[d.reason]}</span>
                    <span className={`chip ${late ? "bg-red-600 text-white" : "bg-amber-100 text-amber-800"}`}>Échéance {formatDateTime(d.deadlineAt)}</span>
                  </div>
                </div>
                <p className="rounded-xl bg-slate-50 p-3 text-sm"><strong>Client :</strong> {d.description}</p>
                <p className="rounded-xl bg-slate-50 p-3 text-sm"><strong>Prestataire :</strong> {d.providerResponse ?? <em className="text-slate-500">pas encore de réponse</em>}</p>
                <ResolveDisputeForm disputeId={d.id} reason={d.reason} />
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="heading mb-3 text-xl">Vérifications en attente ({pendingUsers.length})</h2>
        <div className="space-y-2">
          {pendingUsers.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">Rien à vérifier.</p>}
          {pendingUsers.map((u) => (
            <div key={u.id} className="card flex flex-wrap items-center gap-3 p-3">
              <Avatar user={u} size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{u.firstName} {u.lastName} {u.isProvider && <span className="chip ml-1">Prestataire</span>}</p>
                <p className="text-xs text-slate-500 [overflow-wrap:anywhere]">{u.email} · {u.commune}</p>
              </div>
              {(["id", "address", "bank"] as const).map((f) => {
                const status = u[{ id: "idStatus", address: "addressStatus", bank: "bankStatus" }[f] as "idStatus"];
                if (status !== "PENDING") return null;
                const label = { id: "Identité", address: "Adresse", bank: `IBAN ••${u.ibanLast4 ?? ""}` }[f];
                return (
                  <div key={f} className="flex items-center gap-1 rounded-full bg-slate-50 py-1 pl-3 pr-1 text-sm">
                    {f === "id" && u.idFileUrl ? <a href={u.idFileUrl} target="_blank" className="underline">{label}</a> : label}
                    <form action={setVerification.bind(null, u.id, f, "VERIFIED")}><button className="rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">Valider</button></form>
                    <form action={setVerification.bind(null, u.id, f, "REJECTED")}><button className="rounded-full bg-white px-2 py-0.5 text-xs text-red-600">Refuser</button></form>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="heading mb-3 text-xl">Derniers inscrits</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr><th className="p-3">Membre</th><th className="p-3">Commune</th><th className="p-3">Rôle</th><th className="p-3">Inscrit</th><th className="p-3"></th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {latestUsers.map((u) => (
                <tr key={u.id}>
                  <td className="p-3">{u.firstName} {u.lastName}<br /><span className="text-xs text-slate-500 [overflow-wrap:anywhere]">{u.email}</span></td>
                  <td className="p-3">{u.commune}</td>
                  <td className="p-3">{u.role === "ADMIN" ? "Admin" : u.isProvider ? "Prestataire" : "Client"}</td>
                  <td className="p-3 text-slate-500">{timeAgo(u.createdAt)}</td>
                  <td className="p-3 text-right">
                    {u.role !== "ADMIN" && (
                      <form action={setSuspended.bind(null, u.id, !u.suspended)}>
                        <button className={`text-xs ${u.suspended ? "text-brand-700" : "text-red-600"} hover:underline`}>{u.suspended ? "Réactiver" : "Suspendre"}</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-display text-xl font-bold">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
