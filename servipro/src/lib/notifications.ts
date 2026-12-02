import "server-only";
import { prisma } from "./db";

/**
 * Notification in-app. En production, brancher ici l'envoi d'e-mails, SMS ou WhatsApp Business
 * (Brevo, Twilio…) : les numéros +594 (fixe) et +694 (mobile) sont gérés par ces fournisseurs.
 */
export async function notify(userId: string, title: string, body: string, link?: string) {
  await prisma.notification.create({ data: { userId, title, body, link } });
  if (process.env.NODE_ENV !== "test") console.info(`[notification] ${userId} — ${title}`);
}
