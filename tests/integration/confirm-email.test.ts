// Confirmation manuelle de l'adresse e-mail par l'administrateur.
import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb, db } from "@/lib/db";
import { notifications, users } from "@/lib/db/schema";
import { newId } from "@/lib/ids";
import { confirmUserEmail } from "@/lib/services/moderation";

beforeEach(async () => {
  await db.execute(sql`truncate users cascade`);
});
afterAll(closeDb);

describe("confirmUserEmail", () => {
  it("confirme l'adresse et prévient le membre", async () => {
    const id = newId();
    await db.insert(users).values({ id, email: `${id}@laposte.test`, passwordHash: "x", name: "Sophie", commune: "cayenne" });
    await confirmUserEmail(id);
    const [u] = await db.select({ v: users.emailVerifiedAt }).from(users).where(eq(users.id, id));
    expect(u.v).toBeInstanceOf(Date);
    const notes = await db.select().from(notifications).where(eq(notifications.userId, id));
    expect(notes).toHaveLength(1);
    expect(notes[0].title).toContain("confirmée");
  });

  it("refuse une adresse déjà confirmée ou un membre inconnu", async () => {
    const id = newId();
    await db.insert(users).values({ id, email: `${id}@test.gf`, passwordHash: "x", name: "Kévin", commune: "cayenne", emailVerifiedAt: new Date() });
    await expect(confirmUserEmail(id)).rejects.toThrow("déjà confirmée");
    await expect(confirmUserEmail("inconnu")).rejects.toThrow("introuvable");
  });
});
