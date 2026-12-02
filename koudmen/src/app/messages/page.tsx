import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { Avatar } from "@/components/Avatar";
import { CategoryIcon } from "@/components/CategoryIcon";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const user = await requireUser("/messages");
  const offers = await prisma.offer.findMany({
    where: { OR: [{ providerId: user.id }, { job: { clientId: user.id } }], messages: { some: {} } },
    include: {
      job: { include: { client: true } },
      provider: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
      _count: { select: { messages: { where: { readAt: null, senderId: { not: user.id } } } } },
    },
  });
  offers.sort((a, b) => b.messages[0].createdAt.getTime() - a.messages[0].createdAt.getTime());

  return (
    <div className="container-app max-w-3xl py-8">
      <h1 className="heading text-3xl">Messages</h1>
      <p className="mt-1 text-sm text-slate-600">Une conversation par offre. Les numéros et e-mails sont masqués pour votre sécurité.</p>
      <ul className="mt-6 space-y-2">
        {offers.length === 0 && <li className="card p-6 text-center text-sm text-slate-500">Aucune conversation pour le moment.</li>}
        {offers.map((o) => {
          const other = o.providerId === user.id ? o.job.client : o.provider;
          const last = o.messages[0];
          return (
            <li key={o.id}>
              <Link href={`/messages/${o.id}`} className="card flex items-center gap-3 p-3 hover:bg-slate-50">
                <Avatar user={other} size={46} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold">{other.firstName} {other.lastName[0]}.</p>
                    <span className="shrink-0 text-xs text-slate-500">{timeAgo(last.createdAt)}</span>
                  </div>
                  <p className="flex items-center gap-1 text-xs text-slate-500"><CategoryIcon category={o.job.category} className="h-3.5 w-3.5" />{o.job.title}</p>
                  <p className={`truncate text-sm ${o._count.messages ? "font-semibold text-encre" : "text-slate-600"}`}>{last.senderId === user.id ? "Vous : " : ""}{last.body}</p>
                </div>
                {o._count.messages > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-laterite-500 px-1.5 text-xs font-bold text-white">{o._count.messages}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
