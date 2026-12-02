"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import { maskContacts } from "@/lib/rules";
import type { FormState } from "@/components/FormMessage";
import { firstError, formObject } from "./_utils";
import { APP_NAME } from "@/lib/constants";

const schema = z.object({ offerId: z.string(), body: z.string().min(1, "Message vide.").max(2000) });

export async function sendMessage(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = schema.safeParse(formObject(fd));
  if (!parsed.success) return firstError(parsed.error);
  const offer = await prisma.offer.findUnique({ where: { id: parsed.data.offerId }, include: { job: true } });
  if (!offer || (offer.providerId !== user.id && offer.job.clientId !== user.id)) return { error: "Conversation introuvable." };

  const { text, masked } = maskContacts(parsed.data.body);
  await prisma.message.create({ data: { offerId: offer.id, senderId: user.id, body: text, masked } });
  const recipient = offer.providerId === user.id ? offer.job.clientId : offer.providerId;
  await notify(recipient, `Message de ${user.firstName}`, text.slice(0, 120), `/messages/${offer.id}`);
  revalidatePath(`/messages/${offer.id}`);
  return masked
    ? { success: `Envoyé. Les coordonnées ont été masquées : restez sur ${APP_NAME} pour être protégé en cas de problème.` }
    : null;
}
