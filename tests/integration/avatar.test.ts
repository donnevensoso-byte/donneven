// Photo de profil envoyée seule depuis la page compte ou le profil public.
import { eq, sql } from "drizzle-orm";
import sharp from "sharp";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb, db } from "@/lib/db";
import { images, users } from "@/lib/db/schema";
import { newId } from "@/lib/ids";
import { updateAvatar } from "@/lib/services/users";

const photo = (color: string) => sharp({ create: { width: 300, height: 200, channels: 3, background: color } }).jpeg().toBuffer();

beforeEach(async () => {
  await db.execute(sql`truncate users, images cascade`);
});
afterAll(closeDb);

describe("updateAvatar", () => {
  it("enregistre la photo, puis remplace l'ancienne sans la garder", async () => {
    const id = newId();
    await db.insert(users).values({ id, email: `${id}@test.gf`, passwordHash: "x", name: "Sophie Gille", commune: "remire-montjoly" });

    const first = await updateAvatar(id, await photo("#0b6e4f"));
    let [u] = await db.select({ a: users.avatarImageId }).from(users).where(eq(users.id, id));
    expect(u.a).toBe(first);

    const second = await updateAvatar(id, await photo("#ff8f5a"));
    [u] = await db.select({ a: users.avatarImageId }).from(users).where(eq(users.id, id));
    expect(u.a).toBe(second);

    const left = await db.select({ id: images.id }).from(images);
    expect(left.map((r) => r.id)).toEqual([second]);
  });

  it("refuse un fichier qui n'est pas une image", async () => {
    const id = newId();
    await db.insert(users).values({ id, email: `${id}@test.gf`, passwordHash: "x", name: "Kévin", commune: "cayenne" });
    await expect(updateAvatar(id, Buffer.from("pas une image"))).rejects.toThrow("n'a pas pu être lue");
    const [u] = await db.select({ a: users.avatarImageId }).from(users).where(eq(users.id, id));
    expect(u.a).toBeNull();
  });
});
