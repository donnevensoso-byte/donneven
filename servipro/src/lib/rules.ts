// Règles de protection des deux parties (corrigent les défauts relevés sur les plateformes existantes).

/** Après « mission terminée », le client a 72 h pour valider ou signaler un problème. */
export const AUTO_RELEASE_HOURS = 72;
/** Un litige reçoit une décision sous 48 h. */
export const DISPUTE_SLA_HOURS = 48;
/** Avis en double aveugle : publiés quand les deux parties ont noté, ou 14 jours après la mission. */
export const REVIEW_BLIND_DAYS = 14;
/** Délai d'annulation gratuite pour le client. */
export const FREE_CANCEL_HOURS = 24;
/** Part de la main-d'œuvre versée au prestataire en cas d'annulation tardive. */
export const LATE_CANCEL_COMPENSATION = 0.3;

export const HOUR = 3600_000;
export const DAY = 24 * HOUR;

export type CancelActor = "CLIENT" | "PROVIDER";

export type CancelOutcome = {
  allowed: boolean;
  reason?: string;
  /** remboursé au client (frais de service compris) */
  refund: number;
  /** versé au prestataire en dédommagement */
  providerCompensation: number;
};

/**
 * Annulation d'une réservation payée.
 * - Le prestataire annule : le client est remboursé à 100 %, frais de service compris,
 *   et la demande est remise en ligne avec les autres offres reçues.
 * - Le client annule plus de 24 h avant : 100 % remboursé, frais compris.
 * - Le client annule moins de 24 h avant : 30 % de la main-d'œuvre dédommagent le prestataire,
 *   le reste (frais de service compris) est remboursé.
 * - Une mission commencée ne s'annule plus : on passe par un signalement.
 */
export function cancelOutcome(
  actor: CancelActor,
  booking: { total: number; labour: number; startAt: Date },
  now = new Date(),
): CancelOutcome {
  const hoursBefore = (booking.startAt.getTime() - now.getTime()) / HOUR;
  if (hoursBefore <= 0) {
    return { allowed: false, reason: "La mission a commencé : utilisez « Signaler un problème ».", refund: 0, providerCompensation: 0 };
  }
  if (actor === "PROVIDER" || hoursBefore >= FREE_CANCEL_HOURS) {
    return { allowed: true, refund: booking.total, providerCompensation: 0 };
  }
  const providerCompensation = Math.round(booking.labour * LATE_CANCEL_COMPENSATION);
  return { allowed: true, refund: booking.total - providerCompensation, providerCompensation };
}

/** Date de publication d'un avis (double aveugle). */
export function reviewPublishDate(completedAt: Date, otherPartyReviewed: boolean, now = new Date()): Date {
  return otherPartyReviewed ? now : new Date(completedAt.getTime() + REVIEW_BLIND_DAYS * DAY);
}

/**
 * Fiabilité d'un prestataire en % : missions honorées / missions engagées.
 * Une absence (« no-show ») compte double. Null tant qu'il y a moins de 3 missions.
 */
export function reliability(done: number, cancelled: number, noShows: number): number | null {
  const engaged = done + cancelled + noShows;
  if (engaged < 3) return null;
  return Math.max(0, Math.round((done / (done + cancelled + noShows * 2)) * 100));
}

const PHONE = /(?:\+|00)?\d[\d .\-()]{7,}\d/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;

/**
 * Masque les numéros et adresses e-mail dans la messagerie : les échanges restent sur la
 * plateforme (protection du client, notamment après un avis négatif) et la mission reste couverte.
 */
export function maskContacts(text: string): { text: string; masked: boolean } {
  let masked = false;
  const out = text
    .replace(EMAIL, () => {
      masked = true;
      return "[coordonnée masquée]";
    })
    .replace(PHONE, (m) => {
      if (m.replace(/\D/g, "").length < 9) return m;
      masked = true;
      return "[coordonnée masquée]";
    });
  return { text: out, masked };
}
