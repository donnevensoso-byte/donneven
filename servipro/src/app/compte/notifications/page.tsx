import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { markNotificationsRead } from "@/app/actions/profile";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requireUser("/compte/notifications");
  const items = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 60 });
  return (
    <div className="container-app max-w-2xl py-8">
      <div className="flex items-center justify-between">
        <h1 className="heading text-3xl">Notifications</h1>
        {items.some((n) => !n.readAt) && (
          <form action={markNotificationsRead}><button className="text-sm text-vert-texte hover:underline">Tout marquer comme lu</button></form>
        )}
      </div>
      <ul className="mt-6 space-y-2">
        {items.length === 0 && <li className="card p-6 text-center text-sm text-fumee">Rien de neuf.</li>}
        {items.map((n) => {
          const body = (
            <div className={`card p-4 ${n.readAt ? "" : "border-vert bg-voile"}`}>
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{n.title}</p>
                <span className="shrink-0 text-xs text-fumee">{timeAgo(n.createdAt)}</span>
              </div>
              <p className="text-sm text-graphite">{n.body}</p>
            </div>
          );
          return <li key={n.id}>{n.link ? <Link href={n.link}>{body}</Link> : body}</li>;
        })}
      </ul>
    </div>
  );
}
