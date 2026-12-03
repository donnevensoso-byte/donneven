import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/dates";
import { euros } from "@/lib/format";
import { acceptOffer } from "@/app/actions/jobs";
import { Avatar } from "@/components/Avatar";
import { MessageForm } from "@/components/forms/MessageForm";
import { AutoRefresh } from "@/components/AutoRefresh";
import { SubmitButton } from "@/components/SubmitButton";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Conversation" };

export default async function ThreadPage({ params, searchParams }: { params: Promise<{ offerId: string }>; searchParams: Promise<{ erreur?: string }> }) {
  const { offerId } = await params;
  const { erreur } = await searchParams;
  const user = await requireUser(`/messages/${offerId}`);
  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    include: { job: { include: { client: true } }, provider: true, messages: { orderBy: { createdAt: "asc" } }, booking: true },
  });
  if (!offer || (offer.providerId !== user.id && offer.job.clientId !== user.id)) notFound();
  await prisma.message.updateMany({ where: { offerId, senderId: { not: user.id }, readAt: null }, data: { readAt: new Date() } });

  const isClient = offer.job.clientId === user.id;
  const other = isClient ? offer.provider : offer.job.client;

  return (
    <div className="container-app flex max-w-3xl flex-col py-6">
      <AutoRefresh seconds={10} />
      <div className="flex items-center gap-3 border-b border-brume pb-4">
        <Link href="/messages" className="btn-ghost px-2" aria-label="Retour"><ChevronLeft className="h-5 w-5" /></Link>
        <Avatar user={other} size={44} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{other.firstName} {other.lastName[0]}.</p>
          <Link href={`/demandes/${offer.jobId}`} className="block truncate text-xs text-vert-texte hover:underline">{offer.job.title}</Link>
        </div>
        {offer.booking && offer.booking.status !== "CANCELLED" ? (
          <Link href={`/reservations/${offer.booking.id}`} className="btn-outline text-xs">Réservation</Link>
        ) : (
          isClient && offer.status === "PENDING" && offer.job.status === "OPEN" && (
            <form action={acceptOffer.bind(null, offer.id)}>
              <SubmitButton className="btn-primary text-xs" pendingLabel="…">Accepter l&apos;offre</SubmitButton>
            </form>
          )
        )}
      </div>
      {erreur && <p className="mt-3 rounded-xl bg-alerte-50 px-4 py-3 text-sm text-alerte-700">{erreur}</p>}

      <p className="mx-auto mt-4 flex max-w-md items-center gap-2 rounded-xl bg-voile px-3 py-2 text-center text-xs text-carbon">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        Restez sur {APP_NAME} : vos paiements, vos avis et nos garanties ne s&apos;appliquent qu&apos;aux missions réservées ici.
      </p>

      <div className="mt-4 space-y-3">
        <div className="mx-auto max-w-md rounded-2xl border border-brume bg-white p-3 text-center text-sm">
          <p className="text-xs text-fumee">Offre de {offer.provider.firstName}</p>
          <p className="font-semibold">{euros(offer.hourlyRate)}/h · {(offer.minutes / 60).toString().replace(".", ",")} h{offer.travelFee ? ` · déplacement ${euros(offer.travelFee)}` : ""}</p>
          <p className="mt-1 text-graphite">{offer.message}</p>
        </div>
        {offer.messages.map((m) => {
          const mine = m.senderId === user.id;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${Date.now() - m.createdAt.getTime() < 20_000 ? `bulle-nouvelle ${mine ? "origin-bottom-right" : "origin-bottom-left"}` : ""} ${mine ? "rounded-br-sm bg-carbon text-white" : "rounded-bl-sm bg-white shadow-sm"}`}>
                <p className="whitespace-pre-line">{m.body}</p>
                <p className={`mt-1 text-[10px] ${mine ? "text-white/75" : "text-fumee"}`}>
                  {formatDateTime(m.createdAt)}{m.masked ? " · coordonnées masquées" : ""}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] mt-6 bg-papier py-3 md:bottom-0">
        <MessageForm offerId={offer.id} />
      </div>
    </div>
  );
}
