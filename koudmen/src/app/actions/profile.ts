"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { saveUpload } from "@/lib/uploads";
import { CATEGORIES } from "@/lib/categories";
import { ibanIsValid } from "@/lib/iban";
import { COMMUNE_NAMES, LANGUAGES } from "@/lib/guyane";
import { DAY } from "@/lib/rules";
import { euros } from "@/lib/format";
import type { FormState } from "@/components/FormMessage";
import { firstError, formObject } from "./_utils";

const LANG_CODES = LANGUAGES.map((l) => l.code);

function pickLanguages(fd: FormData): string {
  const langs = fd.getAll("languages").map(String).filter((l) => LANG_CODES.includes(l));
  return (langs.length ? langs : ["fr"]).join(",");
}

const profileSchema = z.object({
  firstName: z.string().min(1, "Prénom requis.").max(60),
  lastName: z.string().min(1, "Nom requis.").max(60),
  phone: z.string().regex(/^\+?[0-9 .]{9,18}$/, "Numéro de téléphone invalide.").optional().or(z.literal("")),
  commune: z.enum(COMMUNE_NAMES as [string, ...string[]]),
  address: z.string().max(200).optional(),
  bio: z.string().max(1500).optional(),
});

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  let avatarUrl: string | null = null;
  try {
    avatarUrl = await saveUpload(fd.get("avatar"));
  } catch (e) {
    return { error: (e as Error).message };
  }
  const d = parsed.data;
  await prisma.user.update({
    where: { id: user.id },
    data: {
      firstName: d.firstName,
      lastName: d.lastName,
      phone: d.phone || null,
      commune: d.commune,
      address: d.address || null,
      bio: d.bio || null,
      languages: pickLanguages(fd),
      ...(avatarUrl ? { avatarUrl } : {}),
      // changer d'adresse remet la vérification à zéro
      ...(d.address && d.address !== user.address && user.addressStatus === "VERIFIED" ? { addressStatus: "NONE" } : {}),
    },
  });
  revalidatePath("/compte");
  return { success: "Profil enregistré." };
}

export async function submitVerification(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const data: Record<string, string> = {};
  try {
    const idUrl = await saveUpload(fd.get("idFile"), { allowPdf: true, private: true });
    if (idUrl) {
      data.idFileUrl = idUrl;
      data.idStatus = "PENDING";
    }
    const proof = await saveUpload(fd.get("addressFile"), { allowPdf: true, private: true });
    if (proof) data.addressStatus = "PENDING";
  } catch (e) {
    return { error: (e as Error).message };
  }
  const iban = String(fd.get("iban") ?? "").trim();
  if (iban) {
    if (!ibanIsValid(iban)) return { error: "IBAN invalide : vérifiez la saisie." };
    data.ibanLast4 = iban.replace(/\s/g, "").slice(-4);
    data.bankStatus = "PENDING";
  }
  if (Object.keys(data).length === 0) return { error: "Ajoutez au moins un document ou un IBAN." };
  await prisma.user.update({ where: { id: user.id }, data });
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
  for (const a of admins) await notify(a.id, "Vérification à traiter", `${user.firstName} ${user.lastName} a envoyé des justificatifs.`, "/admin");
  revalidatePath("/compte");
  return { success: "Documents envoyés : vérification sous 24 h ouvrées." };
}

const providerSchema = z.object({
  headline: z.string().min(5, "Ajoutez une phrase d'accroche (5 caractères minimum).").max(90),
  bio: z.string().min(20, "Présentez-vous en quelques lignes (20 caractères minimum).").max(1500),
  radiusKm: z.coerce.number().int().min(0).max(300),
  siret: z.string().regex(/^\d{14}$/, "Le SIRET doit comporter 14 chiffres.").optional().or(z.literal("")),
});

export async function updateProviderProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = providerSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);

  const skills: { category: string; hourlyRate: number; experience: number; description: string | null }[] = [];
  for (const c of CATEGORIES) {
    if (fd.get(`skill_${c.id}`) !== "on") continue;
    const rate = Math.round(Number(String(fd.get(`rate_${c.id}`) ?? "").replace(",", ".")) * 100);
    if (!Number.isFinite(rate) || rate < c.minHourly) return { error: `${c.name} : le tarif minimum est de ${euros(c.minHourly)}/h.` };
    skills.push({
      category: c.id,
      hourlyRate: rate,
      experience: Math.max(0, Math.min(60, Number(fd.get(`exp_${c.id}`) || 0))),
      description: String(fd.get(`desc_${c.id}`) ?? "").slice(0, 300) || null,
    });
  }
  if (skills.length === 0) return { error: "Choisissez au moins un service." };

  const sap = fd.get("sapDeclared") === "on";
  if (sap && !parsed.data.siret) return { error: "Indiquez votre SIRET pour activer le crédit d'impôt." };
  const days = fd.getAll("days").map(String).filter((d) => /^[0-6]$/.test(d));
  const communes = fd.getAll("serviceCommunes").map(String).filter((c) => COMMUNE_NAMES.includes(c));

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        isProvider: true,
        headline: parsed.data.headline,
        bio: parsed.data.bio,
        radiusKm: parsed.data.radiusKm,
        siret: parsed.data.siret || null,
        sapDeclared: sap,
        languages: pickLanguages(fd),
        availableDays: (days.length ? days : ["1", "2", "3", "4", "5"]).join(","),
        serviceCommunes: communes.join(","),
      },
    }),
    prisma.skill.deleteMany({ where: { userId: user.id, category: { notIn: skills.map((s) => s.category) } } }),
    ...skills.map((s) =>
      prisma.skill.upsert({
        where: { userId_category: { userId: user.id, category: s.category } },
        create: { ...s, userId: user.id },
        update: s,
      }),
    ),
  ]);
  revalidatePath("/compte/prestataire");
  return {
    success: user.isProvider
      ? "Profil prestataire mis à jour."
      : `Profil prestataire activé ! ${user.idStatus === "NONE" ? "Ajoutez votre pièce d'identité dans « Mon compte » pour faire vos premières offres." : ""}`,
  };
}

export async function activateSerenity() {
  const user = await requireUser("/pass-serenite");
  const base = user.serenityUntil && user.serenityUntil > new Date() ? user.serenityUntil : new Date();
  // Démo : 30 jours offerts. En production : abonnement Stripe (mode subscription).
  await prisma.user.update({ where: { id: user.id }, data: { serenityUntil: new Date(base.getTime() + 30 * DAY) } });
  await notify(user.id, "Pass Sérénité activé ✨", "Vos frais de service sont offerts sur toutes vos réservations.", "/compte");
  revalidatePath("/pass-serenite");
  revalidatePath("/compte");
}

export async function cancelSerenity() {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { serenityUntil: null } });
  revalidatePath("/compte");
  revalidatePath("/pass-serenite");
}

export async function toggleFavorite(providerId: string) {
  const user = await requireUser(`/prestataires/${providerId}`);
  const key = { ownerId_providerId: { ownerId: user.id, providerId } };
  const exists = await prisma.favorite.findUnique({ where: key });
  if (exists) await prisma.favorite.delete({ where: key });
  else await prisma.favorite.create({ data: { ownerId: user.id, providerId } });
  revalidatePath(`/prestataires/${providerId}`);
  revalidatePath("/compte/favoris");
}

export async function markNotificationsRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/compte/notifications");
}

