import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { bookings, images, listings, reports, users } from "../db/schema";
import { UserError } from "../errors";
import { COMMUNES } from "../guyane";
import { isValidSiret, normalizeSiret } from "../siret";
import { saveImage } from "./images";
import { ratingSummary } from "./reviews";

const communeSlugs = COMMUNES.map((c) => c.slug) as [string, ...string[]];

export const profileSchema = z
  .object({
    name: z.string().trim().min(2, "Indiquez votre prénom et nom").max(60),
    commune: z.enum(communeSlugs, { message: "Choisissez votre commune" }),
    phone: z
      .string()
      .trim()
      .max(20)
      .transform((v) => v.replace(/[^\d+]/g, ""))
      .refine((v) => v === "" || /^(\+\d{8,15}|0\d{9})$/.test(v), "Numéro invalide (ex. 0694 12 34 56)")
      .transform((v) => (v === "" ? null : v)),
    bio: z
      .string()
      .trim()
      .max(500, "500 caractères maximum")
      .transform((v) => (v === "" ? null : v)),
    isPro: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
    companyName: z.string().trim().max(80, "80 caractères maximum").nullish(),
    siret: z.string().trim().max(30).nullish(),
  })
  .superRefine((v, ctx) => {
    if (!v.isPro) return;
    if (!v.companyName || v.companyName.length < 2) {
      ctx.addIssue({ code: "custom", path: ["companyName"], message: "Indiquez le nom de votre entreprise" });
    }
    if (!isValidSiret(v.siret ?? "")) {
      ctx.addIssue({ code: "custom", path: ["siret"], message: "SIRET invalide : vérifiez les 14 chiffres sur annuaire-entreprises.data.gouv.fr" });
    }
  })
  // Un particulier n'a ni entreprise ni SIRET : on efface ce qui aurait été saisi avant
  .transform(({ isPro, companyName, siret, ...rest }) => ({
    ...rest,
    isPro,
    companyName: isPro ? companyName! : null,
    siret: isPro ? normalizeSiret(siret!) : null,
  }));

export async function updateProfile(userId: string, input: z.output<typeof profileSchema>, avatar?: Buffer) {
  let avatarImageId: string | undefined;
  if (avatar) avatarImageId = await saveImage(userId, avatar);
  const [previous] = await db.select({ avatarImageId: users.avatarImageId }).from(users).where(eq(users.id, userId)).limit(1);
  await db
    .update(users)
    .set({ ...input, ...(avatarImageId ? { avatarImageId } : {}) })
    .where(eq(users.id, userId));
  if (avatarImageId && previous?.avatarImageId) {
    await db.delete(images).where(eq(images.id, previous.avatarImageId));
  }
}

/** Remplace la photo de profil seule (depuis la page compte ou le profil public). */
export async function updateAvatar(userId: string, avatar: Buffer): Promise<string> {
  const avatarImageId = await saveImage(userId, avatar);
  const [previous] = await db.select({ avatarImageId: users.avatarImageId }).from(users).where(eq(users.id, userId)).limit(1);
  await db.update(users).set({ avatarImageId }).where(eq(users.id, userId));
  if (previous?.avatarImageId) await db.delete(images).where(eq(images.id, previous.avatarImageId));
  return avatarImageId;
}

export async function getPublicProfile(userId: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      commune: users.commune,
      bio: users.bio,
      avatarImageId: users.avatarImageId,
      createdAt: users.createdAt,
      bannedAt: users.bannedAt,
      emailVerifiedAt: users.emailVerifiedAt,
      phone: users.phone,
      isPro: users.isPro,
      companyName: users.companyName,
      siret: users.siret,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user || user.bannedAt) return null;
  const [rating, [stats]] = await Promise.all([
    ratingSummary(userId),
    db
      .select({
        rentalsAsOwner: sql<number>`(select count(*)::int from ${bookings} b where b.owner_id = ${userId} and b.status = 'completed')`,
        rentalsAsRenter: sql<number>`(select count(*)::int from ${bookings} b where b.renter_id = ${userId} and b.status = 'completed')`,
        listingCount: sql<number>`(select count(*)::int from ${listings} l where l.owner_id = ${userId} and l.status = 'active')`,
        // Taux de réponse aux demandes reçues (acceptées ou refusées avant expiration)
        answered: sql<number>`(select count(*)::int from ${bookings} b where b.owner_id = ${userId} and b.responded_at is not null)`,
        received: sql<number>`(select count(*)::int from ${bookings} b where b.owner_id = ${userId} and b.status <> 'pending' and not (b.status = 'cancelled' and b.responded_at is null))`,
        // Délai de réponse habituel (médiane des 10 dernières réponses), en heures
        typicalResponseHours: sql<number | null>`(select round(percentile_cont(0.5) within group (order by extract(epoch from r.responded_at - r.created_at) / 3600))::int
          from (select b.responded_at, b.created_at from ${bookings} b where b.owner_id = ${userId} and b.responded_at is not null order by b.responded_at desc limit 10) r)`,
      })
      .from(sql`(select 1) as one`),
  ]);
  const { phone, ...publicFields } = user; // le numéro n'est jamais exposé sur le profil public
  return {
    ...publicFields,
    rating,
    stats: {
      ...stats,
      responseRate: stats.received > 0 ? Math.round((stats.answered / stats.received) * 100) : null,
      hasPhone: Boolean(phone),
    },
  };
}

export async function getAccount(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw new UserError("Compte introuvable.");
  return user;
}

export async function deleteAccount(userId: string) {
  const [open] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        sql`(${bookings.renterId} = ${userId} or ${bookings.ownerId} = ${userId})`,
        sql`${bookings.status} in ('pending', 'accepted', 'ongoing')`,
      ),
    )
    .limit(1);
  if (open) throw new UserError("Vous avez des réservations en cours. Terminez-les ou annulez-les avant de supprimer votre compte.");
  // Supprimer le compte effacerait la réservation, ses photos et le litige : on attend sa clôture.
  const [dispute] = await db
    .select({ id: reports.id })
    .from(reports)
    .innerJoin(bookings, eq(bookings.id, reports.bookingId))
    .where(and(eq(reports.status, "open"), sql`(${bookings.renterId} = ${userId} or ${bookings.ownerId} = ${userId})`))
    .limit(1);
  if (dispute) throw new UserError("Un litige est ouvert sur une de vos locations : votre compte pourra être supprimé une fois le litige clos par l'équipe Zouti.");
  await db.delete(users).where(eq(users.id, userId));
}
