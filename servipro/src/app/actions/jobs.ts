"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { saveUploads } from "@/lib/uploads";
import { CATEGORY_IDS, getCategory, normalizeAnswers } from "@/lib/categories";
import { estimate } from "@/lib/estimate";
import { COMMUNE_NAMES, canServe } from "@/lib/guyane";
import { TIME_SLOT_IDS, RECURRENCE_IDS, todayLocal } from "@/lib/dates";
import { createBookingFromOffer } from "@/lib/bookings";
import { euros, splitList } from "@/lib/format";
import type { FormState } from "@/components/FormMessage";
import { eurosField, firstError, formObject } from "./_utils";

const jobSchema = z.object({
  category: z.enum(CATEGORY_IDS, { message: "Service invalide." }),
  subcategory: z.string().max(40),
  answers: z.string().max(4000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
  timeSlot: z.enum(TIME_SLOT_IDS),
  recurrence: z.enum(RECURRENCE_IDS),
  commune: z.enum(COMMUNE_NAMES as [string, ...string[]], { message: "Commune invalide." }),
  address: z.string().min(5, "Indiquez une adresse précise.").max(200),
  title: z.string().max(90).optional(),
  description: z.string().min(10, "Décrivez votre demande en quelques mots (10 caractères minimum).").max(3000),
  invitedProviderId: z.string().optional(),
});

export async function createJob(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/demande/nouvelle");
  const parsed = jobSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  const d = parsed.data;
  if (d.date < todayLocal()) return { error: "La date doit être aujourd'hui ou plus tard." };

  const category = getCategory(d.category)!;
  const subcategory = category.subcategories.some((s) => s.id === d.subcategory) ? d.subcategory : category.subcategories[0].id;
  let raw: Record<string, unknown> = {};
  try {
    raw = JSON.parse(d.answers);
  } catch {
    /* réponses par défaut */
  }
  const answers = normalizeAnswers(category, raw);
  const est = estimate(category.id, subcategory, answers);

  let photos: string[] = [];
  try {
    photos = await saveUploads(fd.getAll("photos"), 5);
  } catch (e) {
    return { error: (e as Error).message };
  }

  const invited = d.invitedProviderId
    ? await prisma.user.findFirst({ where: { id: d.invitedProviderId, isProvider: true, suspended: false } })
    : null;

  const job = await prisma.job.create({
    data: {
      clientId: user.id,
      invitedProviderId: invited?.id,
      category: category.id,
      subcategory,
      title: d.title?.trim() || category.subcategories.find((s) => s.id === subcategory)!.name,
      description: d.description,
      answers: JSON.stringify(answers),
      commune: d.commune,
      address: d.address,
      date: d.date,
      timeSlot: d.timeSlot,
      recurrence: d.recurrence,
      estimatedMinutes: est.minutes,
      helpers: est.helpers,
      photos: photos.join(","),
    },
  });
  if (!user.address) await prisma.user.update({ where: { id: user.id }, data: { address: d.address } });

  // Alerte aux prestataires qualifiés qui desservent la commune
  const providers = await prisma.user.findMany({
    where: { isProvider: true, suspended: false, id: { not: user.id }, skills: { some: { category: category.id } } },
  });
  const matching = providers.filter((p) => canServe({ commune: p.commune, serviceCommunes: splitList(p.serviceCommunes), radiusKm: p.radiusKm }, d.commune));
  for (const p of matching.slice(0, 30)) {
    if (p.id === invited?.id) continue;
    await notify(p.id, "Nouvelle mission près de chez vous", `${job.title} à ${d.commune}.`, `/demandes/${job.id}`);
  }
  if (invited) await notify(invited.id, `${user.firstName} vous demande directement`, `${job.title} à ${d.commune}. Faites votre offre !`, `/demandes/${job.id}`);

  redirect(`/demandes/${job.id}?publiee=1`);
}

export async function cancelJob(jobId: string) {
  const user = await requireUser();
  const job = await prisma.job.findUnique({ where: { id: jobId }, include: { offers: true } });
  if (!job || job.clientId !== user.id || job.status !== "OPEN") return;
  await prisma.job.update({ where: { id: jobId }, data: { status: "CANCELLED" } });
  for (const o of job.offers.filter((o) => o.status === "PENDING")) {
    await notify(o.providerId, "Demande retirée", `Le client a retiré « ${job.title} ».`);
  }
  revalidatePath(`/demandes/${jobId}`);
}

const offerSchema = z.object({
  jobId: z.string(),
  hourlyRate: eurosField("Tarif horaire", 1),
  hours: z
    .string()
    .transform((s) => Math.round(Number(s.replace(",", ".")) * 60))
    .refine((m) => Number.isFinite(m) && m >= 30 && m <= 60 * 80, "Durée invalide (30 min minimum)."),
  travelFee: eurosField("Frais de déplacement"),
  materialsFee: eurosField("Fournitures"),
  message: z.string().min(10, "Présentez-vous en quelques mots (10 caractères minimum).").max(1500),
});

export async function makeOffer(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = offerSchema.safeParse({ travelFee: "0", materialsFee: "0", ...formObject(fd) });
  if (!parsed.success) return firstError(parsed.error);
  const d = parsed.data;

  if (!user.isProvider) return { error: "Activez votre profil prestataire pour faire des offres." };
  if (user.idStatus === "NONE" || user.idStatus === "REJECTED") return { error: "Ajoutez votre pièce d'identité dans « Mon compte » avant de faire une offre." };
  const job = await prisma.job.findUnique({ where: { id: d.jobId } });
  if (!job || job.status !== "OPEN") return { error: "Cette demande n'accepte plus d'offres." };
  if (job.clientId === user.id) return { error: "Vous ne pouvez pas répondre à votre propre demande." };

  const category = getCategory(job.category)!;
  if (d.hourlyRate < category.minHourly) {
    return { error: `Le tarif minimum pour ${category.name.toLowerCase()} est de ${euros(category.minHourly)}/h : chaque mission doit être correctement payée.` };
  }

  const existing = await prisma.offer.findUnique({ where: { jobId_providerId: { jobId: job.id, providerId: user.id } } });
  if (existing && existing.status === "ACCEPTED") return { error: "Votre offre a déjà été acceptée." };
  const data = { hourlyRate: d.hourlyRate, minutes: d.hours, travelFee: d.travelFee, materialsFee: d.materialsFee, message: d.message, status: "PENDING" };
  if (existing) await prisma.offer.update({ where: { id: existing.id }, data });
  else await prisma.offer.create({ data: { ...data, jobId: job.id, providerId: user.id } });

  await notify(job.clientId, existing ? "Offre mise à jour" : "Nouvelle offre reçue", `${user.firstName} propose ses services pour « ${job.title} ».`, `/demandes/${job.id}`);
  revalidatePath(`/demandes/${job.id}`);
  return { success: existing ? "Offre mise à jour." : "Offre envoyée ! Le client est prévenu." };
}

export async function withdrawOffer(offerId: string) {
  const user = await requireUser();
  const offer = await prisma.offer.findUnique({ where: { id: offerId } });
  if (!offer || offer.providerId !== user.id || offer.status !== "PENDING") return;
  await prisma.offer.update({ where: { id: offerId }, data: { status: "WITHDRAWN" } });
  revalidatePath(`/demandes/${offer.jobId}`);
}

export async function declineOffer(offerId: string) {
  const user = await requireUser();
  const offer = await prisma.offer.findUnique({ where: { id: offerId }, include: { job: true } });
  if (!offer || offer.job.clientId !== user.id || offer.status !== "PENDING") return;
  await prisma.offer.update({ where: { id: offerId }, data: { status: "DECLINED" } });
  await notify(offer.providerId, "Offre déclinée", `Le client a choisi une autre option pour « ${offer.job.title} ».`);
  revalidatePath(`/demandes/${offer.jobId}`);
}

export async function acceptOffer(offerId: string) {
  const user = await requireUser();
  let bookingId: string;
  try {
    bookingId = (await createBookingFromOffer(offerId, user.id)).id;
  } catch (e) {
    redirect(`/messages/${offerId}?erreur=${encodeURIComponent((e as Error).message)}`);
  }
  redirect(`/reservations/${bookingId}/paiement`);
}
