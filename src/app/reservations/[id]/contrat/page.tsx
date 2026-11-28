import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContractCommitments } from "@/components/contract-terms";
import { PrintButton } from "@/components/print-button";
import { requireUser } from "@/lib/auth";
import { imageUrl } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/dates";
import { communeName, conditionLabel } from "@/lib/guyane";
import { formatEuros } from "@/lib/money";
import { listBookingPhotos, type BookingPhoto } from "@/lib/services/booking-photos";
import { getBookingForAdmin, getBookingForUser } from "@/lib/services/bookings";
import { formatSiret } from "@/lib/siret";

export const metadata: Metadata = { title: "Contrat de location", robots: { index: false } };

function PhotoStrip({ photos }: { photos: BookingPhoto[] }) {
  if (photos.length === 0) return null;
  // Une remarque est jointe à chaque photo d'un même envoi : on ne l'écrit qu'une fois.
  const notes = [...new Map(photos.filter((p) => p.note).map((p) => [`${p.authorId}|${p.note}`, p])).values()];
  return (
    <>
      <ul className="mt-2 grid grid-cols-4 gap-1">
        {photos.map((p) => (
          <li key={p.imageId}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(p.imageId, "thumb")} alt="" className="aspect-square w-full rounded object-cover" />
            <p className="text-[9px] leading-tight text-muted">{formatDateTime(p.createdAt)}</p>
          </li>
        ))}
      </ul>
      {notes.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-ink">
          {notes.map((p) => (
            <li key={p.imageId}>
              « {p.note} » <span className="text-muted">– {p.authorName ?? "un membre"}, {formatDateTime(p.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Acceptance({ who, name, at }: { who: string; name: string; at: Date | null }) {
  return (
    <div className="rounded-lg border border-line p-3">
      <p className="text-xs font-semibold text-muted uppercase">{who}</p>
      <p className="mt-1 font-semibold">{name}</p>
      <p>{at ? `Contrat accepté en ligne le ${formatDateTime(at)}` : "Acceptation non enregistrée"}</p>
    </div>
  );
}

type PartyPerson = { name: string; phone: string | null; email: string; isPro: boolean; companyName: string | null; siret: string | null };

function Party({ title, person }: { title: string; person: PartyPerson }) {
  return (
    <div className="rounded-lg border border-line p-3">
      <p className="text-xs font-semibold text-muted uppercase">{title}</p>
      {person.isPro && person.companyName ? (
        <>
          <p className="mt-1 font-semibold">{person.companyName}</p>
          <p>SIRET : {person.siret ? formatSiret(person.siret) : "non renseigné"}</p>
          <p>Représentée par {person.name}</p>
        </>
      ) : (
        <p className="mt-1 font-semibold">{person.name}</p>
      )}
      <p>Tél. : {person.phone ?? "non renseigné"}</p>
      <p>E-mail : {person.email}</p>
    </div>
  );
}

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/reservations/${id}/contrat`);
  // L'équipe peut lire le contrat pour arbitrer un litige.
  const data = (await getBookingForUser(user.id, id)) ?? (user.role === "admin" ? await getBookingForAdmin(id) : null);
  if (!data || !["accepted", "ongoing", "completed"].includes(data.booking.status)) notFound();
  const { booking, listing, role, other, self } = data;
  const owner = role === "owner" ? self : other;
  const renter = role === "renter" ? self : other;
  const total = booking.rentalAmount + booking.serviceFee;
  const photos = await listBookingPhotos(booking.id);
  // Réservations conclues en ligne : les deux membres ont coché le contrat. Les plus anciennes gardent
  // le contrat papier (lignes à remplir et signatures).
  const online = Boolean(booking.renterContractAcceptedAt);
  const handedOver = Boolean(booking.handedOverAt);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 print:max-w-none print:p-0">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href={`/reservations/${id}`} className="text-sm text-brand-600 hover:underline">← Retour à la réservation</Link>
        <PrintButton label={online ? "Enregistrer en PDF" : undefined} />
      </div>
      <article className="space-y-5 bg-white p-6 text-sm leading-relaxed shadow-card print:shadow-none sm:p-10">
        <header className="text-center">
          <h1 className="text-xl font-bold">
            Contrat de location de matériel{owner.isPro ? "" : " entre particuliers"}
          </h1>
          <p className="text-muted">Réservation Zouti n° {booking.id}</p>
          {online && <p className="mt-2 inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Accepté en ligne : rien à imprimer ni à signer</p>}
        </header>

        <section className="grid gap-3 sm:grid-cols-2 print:grid-cols-2">
          <Party title="Le propriétaire (loueur)" person={owner} />
          <Party title="Le locataire" person={renter} />
        </section>

        <section>
          <h2 className="font-semibold">1. Matériel loué</h2>
          <p>
            <strong>{listing.title}</strong>
            {listing.brand ? ` – ${listing.brand}` : ""} · état déclaré : {conditionLabel(listing.condition)}.
            Retrait à {communeName(listing.commune)}{listing.neighborhood ? ` (${listing.neighborhood})` : ""}.
          </p>
          <p>
            Accessoires remis :{" "}
            {booking.handoverAccessories ??
              (online ? (handedOver ? "aucun noté à la remise" : "notés par le propriétaire à la remise") : "………………………………………………………………………………………")}
          </p>
        </section>

        <section>
          <h2 className="font-semibold">2. Durée</h2>
          <p>
            Du <strong>{formatDate(booking.startDate, { weekday: "long", year: "numeric" })}</strong> au{" "}
            <strong>{formatDate(booking.endDate, { weekday: "long", year: "numeric" })}</strong> inclus, soit {booking.days} jour{booking.days > 1 ? "s" : ""}.
            Heure de remise : {booking.pickupTime ? booking.pickupTime.slice(0, 5).replace(":", " h ") : "……… h ………"} · Heure de retour :{" "}
            {booking.returnTime ? booking.returnTime.slice(0, 5).replace(":", " h ") : "……… h ………"}
          </p>
        </section>

        <section>
          <h2 className="font-semibold">3. Prix et caution</h2>
          <p>
            Prix de la location : <strong>{formatEuros(booking.rentalAmount)}</strong>
            {booking.serviceFee > 0 ? ` (+ ${formatEuros(booking.serviceFee)} de frais de service, total ${formatEuros(total)} payé en ligne)` : ", réglé au propriétaire lors de la remise"}.
          </p>
          <p>
            Caution : <strong>{booking.deposit > 0 ? formatEuros(booking.deposit) : "aucune"}</strong>
            {booking.deposit > 0 && ", remise au propriétaire lors de la remise (chèque non encaissé ou espèces)."}
          </p>
        </section>

        <section>
          <h2 className="font-semibold">4. Engagements</h2>
          <ContractCommitments />
        </section>

        <section>
          <h2 className="font-semibold">5. État des lieux</h2>
          <table className="mt-2 w-full border-collapse text-left">
            <thead>
              <tr>
                <th className="w-1/2 border border-line p-2">Au départ</th>
                <th className="w-1/2 border border-line p-2">Au retour</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="h-28 border border-line p-2 align-top text-muted">
                  {online ? "Photos datées prises à la remise :" : "État, défauts constatés, niveau de carburant / batterie :"}
                  <PhotoStrip photos={photos.filter((p) => p.stage === "handover")} />
                </td>
                <td className="h-28 border border-line p-2 align-top text-muted">
                  {online ? "Photos datées prises au retour :" : "État, dommages éventuels, montant retenu sur la caution :"}
                  <PhotoStrip photos={photos.filter((p) => p.stage === "return")} />
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {online ? (
          <section>
            <h2 className="font-semibold">6. Acceptation</h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-2 print:grid-cols-2">
              <Acceptance who="Le propriétaire" name={owner.name} at={booking.ownerContractAcceptedAt} />
              <Acceptance who="Le locataire" name={renter.name} at={booking.renterContractAcceptedAt} />
            </div>
            <p className="mt-2 text-xs text-muted">
              Chaque membre a accepté ce contrat en ligne depuis son compte Zouti
              {booking.handedOverAt ? `. Remise confirmée avec le code du locataire le ${formatDateTime(booking.handedOverAt)}` : ""}
              {booking.returnedAt ? `, retour confirmé le ${formatDateTime(booking.returnedAt)}` : ""}.
            </p>
          </section>
        ) : (
          <section className="grid gap-6 pt-4 sm:grid-cols-2 print:grid-cols-2">
            <div>
              <p>Fait à ……………………, le ……………………</p>
              <p className="mt-2 font-semibold">Signature du propriétaire</p>
              <div className="mt-2 h-20 border-b border-line" />
            </div>
            <div>
              <p>&nbsp;</p>
              <p className="mt-2 font-semibold">Signature du locataire</p>
              <div className="mt-2 h-20 border-b border-line" />
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
