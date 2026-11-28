import { describe, expect, it } from "vitest";
import { profileSchema } from "@/lib/services/users";
import { formatSiret, isValidSiret } from "@/lib/siret";

describe("SIRET", () => {
  it("accepte un SIRET valide, avec ou sans espaces", () => {
    expect(isValidSiret("73282932000074")).toBe(true);
    expect(isValidSiret("732 829 320 00074")).toBe(true);
  });
  it("refuse une mauvaise clé ou une mauvaise longueur", () => {
    expect(isValidSiret("73282932000075")).toBe(false);
    expect(isValidSiret("732829320")).toBe(false);
    expect(isValidSiret("")).toBe(false);
  });
  it("gère l'exception de La Poste", () => {
    expect(isValidSiret("35600000000047")).toBe(true);
    expect(isValidSiret("35600000000048")).toBe(false);
  });
  it("met en forme par groupes", () => {
    expect(formatSiret("73282932000074")).toBe("732 829 320 00074");
  });
});

describe("profil professionnel", () => {
  const base = { name: "Kévin Martin", commune: "cayenne", phone: "", bio: "" };

  it("exige le nom de l'entreprise et un SIRET valide pour un pro", () => {
    const r = profileSchema.safeParse({ ...base, isPro: "on", companyName: "", siret: "123" });
    expect(r.success).toBe(false);
    const paths = r.error?.issues.map((i) => i.path[0]);
    expect(paths).toContain("companyName");
    expect(paths).toContain("siret");
  });

  it("enregistre un pro avec son SIRET sans espaces", () => {
    const r = profileSchema.parse({ ...base, isPro: "on", companyName: "Loc'Matos Guyane", siret: "732 829 320 00074" });
    expect(r).toMatchObject({ isPro: true, companyName: "Loc'Matos Guyane", siret: "73282932000074" });
  });

  it("efface l'entreprise et le SIRET d'un particulier", () => {
    const r = profileSchema.parse({ ...base, isPro: null, companyName: "Ancienne SARL", siret: "73282932000074" });
    expect(r).toMatchObject({ isPro: false, companyName: null, siret: null });
  });
});
