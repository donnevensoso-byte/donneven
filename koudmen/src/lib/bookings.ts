import "server-only";
import { prisma } from "./db";
import { notify } from "./notifications";
import { refund } from "./payments";
import { quote } from "./pricing";
import { getCategory } from "./categories";
import { startOf, todayLocal, formatDateTime } from "./dates";
import { AUTO_RELEASE_HOURS, HOUR, cancelOutcome, type CancelActor } from "./rules";
import { euros } from "./format";

export function hasSerenity(user: { serenityUntil: Date | null }, now = new Date()): boolean {
  return Boolean(user.serenityUntil && user.serenityUntil > now);
}

/** Le client accepte une offre : on fige le prix et on crée la réservation à payer. */
export async function createBookingFromOffer(offerId: string, clientId: string) {
  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    include: { job: { include: { client: true } }, provider: true },
  });
  if (!offer || offer.job.clientId !== clientId) throw new Error("Offre introuvable.");
  if (offer.job.status !== "OPEN") throw new Error("Cette demande n'accepte plus d'offres.");
  if (offer.status !== "PENDING") throw new Error("Cette offre n'est plus disponible.");

  const category = getCategory(offer.job.category);
  const q = quote({
    hourlyRate: offer.hourlyRate,
    minutes: offer.minutes,
    travelFee: offer.travelFee,
    materialsFee: offer.materialsFee,
    serenity: hasSerenity(offer.job.client),
    taxCreditEligible: Boolean(category?.sap && offer.provider.sapDeclared),
  });

  return prisma.$transaction(async (tx) => {
    // une réservation non payée précédente sur cette demande est abandonnée
    const stale = await tx.booking.findMany({ where: { jobId: offer.jobId, status: "PENDING_PAYMENT" } });
    for (const b of stale) {
      await tx.booking.update({ where: { id: b.id }, data: { status: "CANCELLED", cancelledAt: new Date(), cancelledBy: "CLIENT" } });
      await tx.offer.update({ where: { id: b.offerId }, data: { status: "PENDING" } });
    }
    await tx.offer.update({ where: { id: offer.id }, data: { status: "ACCEPTED" } });
    return tx.booking.create({
      data: {
        jobId: offer.jobId,
        offerId: offer.id,
        clientId,
        providerId: offer.providerId,
        startAt: startOf(offer.job.date, offer.job.timeSlot),
        minutes: offer.minutes,
        hourlyRate: offer.hourlyRate,
        labour: q.labour,
        travelFee: q.travelFee,
        materialsFee: q.materialsFee,
        subtotal: q.subtotal,
        clientFee: q.clientFee,
        commission: q.commission,
        total: q.total,
        providerPayout: q.providerPayout,
        taxCredit: q.taxCredit,
      },
    });
  });
}

/** Paiement reçu : les fonds sont en séquestre, la mission est confirmée. */
export async function markBookingPaid(bookingId: string, paymentRef: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { job: true, client: true } });
  if (!booking || booking.status !== "PENDING_PAYMENT") return;
  await prisma.$transaction([
    prisma.booking.update({ where: { id: bookingId }, data: { status: "CONFIRMED", paidAt: new Date(), paymentRef } }),
    prisma.job.update({ where: { id: booking.jobId }, data: { status: "BOOKED" } }),
  ]);
  await notify(
    booking.providerId,
    "Mission confirmée 🎉",
    `${booking.client.firstName} a payé « ${booking.job.title} » le ${formatDateTime(booking.startAt)}. L'adresse est maintenant visible.`,
    `/reservations/${bookingId}`,
  );
  // les autres prestataires sont prévenus que la demande est pourvue
  const others = await prisma.offer.findMany({ where: { jobId: booking.jobId, status: "PENDING" } });
  for (const o of others) {
    await notify(o.providerId, "Demande pourvue", `« ${booking.job.title} » a été confiée à un autre prestataire.`, `/demandes/${booking.jobId}`);
  }
}

/** Le prestataire déclare la mission terminée : le client a 72 h pour valider ou signaler. */
export async function markDoneByProvider(bookingId: string, providerId: string) {
  const b = await prisma.booking.findUnique({ where: { id: bookingId }, include: { job: true } });
  if (!b || b.providerId !== providerId || b.status !== "CONFIRMED") throw new Error("Action impossible.");
  if (b.startAt.getTime() > Date.now()) throw new Error("La mission n'a pas encore commencé.");
  const now = new Date();
  await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "DONE_BY_PROVIDER", providerDoneAt: now, autoReleaseAt: new Date(now.getTime() + AUTO_RELEASE_HOURS * HOUR) },
  });
  await notify(
    b.clientId,
    "Mission terminée ?",
    `Validez « ${b.job.title} » ou signalez un problème sous ${AUTO_RELEASE_HOURS} h. Sans réponse, le paiement sera versé au prestataire.`,
    `/reservations/${bookingId}`,
  );
}

/** Validation par le client (ou automatique) : le prestataire est payé. */
export async function completeBooking(bookingId: string, auto = false) {
  const b = await prisma.booking.findUnique({ where: { id: bookingId }, include: { job: true } });
  if (!b || (b.status !== "DONE_BY_PROVIDER" && b.status !== "CONFIRMED")) return;
  const now = new Date();
  await prisma.$transaction([
    prisma.booking.update({ where: { id: bookingId }, data: { status: "COMPLETED", completedAt: now, payoutAt: now } }),
    prisma.job.update({ where: { id: b.jobId }, data: { status: "DONE" } }),
  ]);
  await notify(
    b.providerId,
    "Paiement versé 💸",
    `${euros(b.providerPayout)} pour « ${b.job.title} » ${auto ? "(validation automatique après 72 h)" : "validés par le client"}. Laissez un avis !`,
    `/reservations/${bookingId}`,
  );
  await notify(b.clientId, "Comment s'est passée la mission ?", "Votre avis reste caché jusqu'à ce que le prestataire ait aussi noté (14 jours maximum).", `/reservations/${bookingId}`);
}

export async function cancelBooking(bookingId: string, actor: CancelActor, userId: string) {
  const b = await prisma.booking.findUnique({ where: { id: bookingId }, include: { job: true } });
  if (!b) throw new Error("Réservation introuvable.");
  if ((actor === "CLIENT" && b.clientId !== userId) || (actor === "PROVIDER" && b.providerId !== userId)) throw new Error("Action non autorisée.");

  if (b.status === "PENDING_PAYMENT") {
    await prisma.$transaction([
      prisma.booking.update({ where: { id: b.id }, data: { status: "CANCELLED", cancelledAt: new Date(), cancelledBy: actor } }),
      prisma.offer.update({ where: { id: b.offerId }, data: { status: actor === "PROVIDER" ? "WITHDRAWN" : "PENDING" } }),
    ]);
    return { refund: 0 };
  }
  if (b.status !== "CONFIRMED") throw new Error("Cette réservation ne peut plus être annulée.");

  const outcome = cancelOutcome(actor, b);
  if (!outcome.allowed) throw new Error(outcome.reason);

  await refund(b.paymentRef, outcome.refund);
  await prisma.$transaction([
    prisma.booking.update({
      where: { id: b.id },
      data: { status: "CANCELLED", cancelledAt: new Date(), cancelledBy: actor, refundAmount: outcome.refund, compensation: outcome.providerCompensation },
    }),
    prisma.offer.update({ where: { id: b.offerId }, data: { status: "WITHDRAWN" } }),
    // annulation par le prestataire : la demande repart en ligne avec les autres offres
    prisma.job.update({ where: { id: b.jobId }, data: { status: actor === "PROVIDER" ? "OPEN" : "CANCELLED" } }),
  ]);

  if (actor === "PROVIDER") {
    await notify(
      b.clientId,
      "Le prestataire a annulé",
      `Vous êtes remboursé de ${euros(outcome.refund)}, frais de service compris. Votre demande est de nouveau en ligne et les autres offres sont toujours disponibles.`,
      `/demandes/${b.jobId}`,
    );
  } else {
    await notify(b.providerId, "Mission annulée par le client", `« ${b.job.title} » est annulée.${outcome.providerCompensation ? ` Vous recevez ${euros(outcome.providerCompensation)} de dédommagement.` : ""}`, `/reservations/${b.id}`);
  }
  return outcome;
}

/**
 * Traitements différés, exécutés à l'affichage des pages concernées (pas besoin de cron en démo) :
 * versement automatique après 72 h, expiration des demandes passées et des réservations non payées.
 */
export async function processDue(now = new Date()) {
  const due = await prisma.booking.findMany({ where: { status: "DONE_BY_PROVIDER", autoReleaseAt: { lte: now } }, select: { id: true } });
  for (const b of due) await completeBooking(b.id, true);

  const today = todayLocal(now);
  await prisma.job.updateMany({ where: { status: "OPEN", date: { lt: today } }, data: { status: "EXPIRED" } });

  const unpaid = await prisma.booking.findMany({ where: { status: "PENDING_PAYMENT", startAt: { lte: now } }, select: { id: true, offerId: true } });
  for (const b of unpaid) {
    await prisma.$transaction([
      prisma.booking.update({ where: { id: b.id }, data: { status: "CANCELLED", cancelledAt: now, cancelledBy: "SYSTEM" } }),
      prisma.offer.update({ where: { id: b.offerId }, data: { status: "PENDING" } }),
    ]);
  }
}
