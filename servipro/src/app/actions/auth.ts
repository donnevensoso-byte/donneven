"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { endSession, startSession } from "@/lib/auth";
import { COMMUNE_NAMES } from "@/lib/guyane";
import type { FormState } from "@/components/FormMessage";
import { firstError, formObject, safeNext } from "./_utils";
import { APP_NAME } from "@/lib/constants";

const registerSchema = z.object({
  firstName: z.string().min(1, "Le prénom est requis.").max(60),
  lastName: z.string().min(1, "Le nom est requis.").max(60),
  email: z.email("Adresse e-mail invalide.").transform((s) => s.toLowerCase()),
  phone: z.string().regex(/^\+?[0-9 .]{9,18}$/, "Numéro de téléphone invalide.").optional().or(z.literal("")),
  commune: z.enum(COMMUNE_NAMES as [string, ...string[]], { message: "Commune invalide." }),
  role: z.enum(["client", "prestataire"]).default("client"),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
  cgu: z.literal("on", { message: "Vous devez accepter les conditions générales." }),
  suite: z.string().optional(),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  const d = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email: d.email } });
  if (exists) return { error: "Un compte existe déjà avec cette adresse e-mail." };

  const user = await prisma.user.create({
    data: {
      firstName: d.firstName,
      lastName: d.lastName,
      email: d.email,
      phone: d.phone || null,
      commune: d.commune,
      passwordHash: await bcrypt.hash(d.password, 10),
    },
  });
  await prisma.notification.create({
    data: {
      userId: user.id,
      title: `Bienvenue sur ${APP_NAME}`,
      body:
        d.role === "prestataire"
          ? "Ajoutez vos services, vos tarifs et votre pièce d'identité pour commencer à recevoir des missions."
          : "Publiez votre première demande : c'est gratuit et vous recevez des offres en quelques heures.",
      link: d.role === "prestataire" ? "/compte/prestataire" : "/demande/nouvelle",
    },
  });
  await startSession(user.id);
  redirect(safeNext(d.suite, d.role === "prestataire" ? "/compte/prestataire?bienvenue=1" : "/compte?bienvenue=1"));
}

const loginSchema = z.object({
  email: z.email("Adresse e-mail invalide.").transform((s) => s.toLowerCase()),
  password: z.string().min(1, "Mot de passe requis."),
  suite: z.string().optional(),
});

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "E-mail ou mot de passe incorrect." };
  }
  if (user.suspended) return { error: "Ce compte est suspendu. Contactez le support." };
  await startSession(user.id);
  redirect(safeNext(parsed.data.suite, user.isProvider ? "/missions" : "/"));
}

export async function logout() {
  await endSession();
  redirect("/");
}
