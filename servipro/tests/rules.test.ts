import { describe, expect, it } from "vitest";
import { estimate, formatDuration } from "@/lib/estimate";
import { clientFee, quote, suggestedTravelFee } from "@/lib/pricing";
import { cancelOutcome, maskContacts, reliability, reviewPublishDate, DAY, HOUR } from "@/lib/rules";
import { canServe, communeDistanceKm } from "@/lib/guyane";
import { CATEGORIES, normalizeAnswers, describeAnswers, getCategory } from "@/lib/categories";
import { ibanIsValid } from "@/lib/iban";
import { startOf, todayLocal, addDays } from "@/lib/dates";
import { initials, plural } from "@/lib/format";

describe("estimateur d'heures", () => {
  it("ménage : 60 m², 1 salle de bain → 2 h", () => {
    expect(estimate("menage", "menage-regulier", { surface: 60, sdb: 1 }).minutes).toBe(120);
  });
  it("grand ménage avec jalousies prend plus de temps", () => {
    const base = estimate("menage", "menage-regulier", { surface: 90, sdb: 2 }).minutes;
    const big = estimate("menage", "grand-menage", { surface: 90, sdb: 2, jalousies: true }).minutes;
    expect(big).toBeGreaterThan(base);
    expect(big % 30).toBe(0);
  });
  it("jardinage : friche haute + évacuation", () => {
    const e = estimate("jardinage", "debroussaillage", { surface: 500, hauteur: "haute", evacuation: true });
    expect(e.minutes).toBe(270); // 500/400*2,5 = 3,125 + 1 = 4,125 → arrondi supérieur 4 h 30
  });
  it("déménagement d'un T3 conseille 2 personnes", () => {
    expect(estimate("demenagement", "aide-demenagement", { logement: "t3", etages: 2 })).toMatchObject({ minutes: 360, helpers: 2 });
  });
  it("valeurs hors bornes ramenées dans les limites", () => {
    const c = getCategory("climatisation")!;
    expect(normalizeAnswers(c, { splits: 99 }).splits).toBe(12);
    expect(normalizeAnswers(c, { splits: "abc" }).splits).toBe(2);
  });
  it("toutes les catégories donnent une estimation avec les valeurs par défaut", () => {
    for (const c of CATEGORIES) {
      const e = estimate(c.id, c.subcategories[0].id, {});
      expect(e.minutes).toBeGreaterThanOrEqual(30);
      expect(c.minHourly).toBeLessThanOrEqual(c.suggestedHourly);
      expect(describeAnswers(c, normalizeAnswers(c, {}))).toBeInstanceOf(Array);
    }
  });
  it("formate les durées", () => {
    expect(formatDuration(90)).toBe("1 h 30");
    expect(formatDuration(120)).toBe("2 h");
    expect(formatDuration(30)).toBe("30 min");
  });
});

describe("tarification transparente", () => {
  it("frais client de 8 % bornés entre 2 € et 25 €", () => {
    expect(clientFee(1000)).toBe(200);
    expect(clientFee(10000)).toBe(800);
    expect(clientFee(100000)).toBe(2500);
    expect(clientFee(10000, true)).toBe(0);
  });
  it("commission sur la main-d'œuvre uniquement", () => {
    const q = quote({ hourlyRate: 2500, minutes: 120, travelFee: 1000, materialsFee: 3000 });
    expect(q.labour).toBe(5000);
    expect(q.subtotal).toBe(9000);
    expect(q.commission).toBe(600);
    expect(q.providerPayout).toBe(8400);
    expect(q.clientFee).toBe(720);
    expect(q.total).toBe(9720);
  });
  it("crédit d'impôt de 50 % hors fournitures", () => {
    const q = quote({ hourlyRate: 2000, minutes: 180, materialsFee: 1000, taxCreditEligible: true });
    expect(q.taxCredit).toBe(Math.round((6000 + q.clientFee) / 2));
    expect(q.netCost).toBe(q.total - q.taxCredit);
  });
  it("frais de déplacement conseillés : 10 km offerts, plafond 40 €", () => {
    expect(suggestedTravelFee(0)).toBe(0);
    expect(suggestedTravelFee(10)).toBe(0);
    expect(suggestedTravelFee(30)).toBe(700);
    expect(suggestedTravelFee(400)).toBe(4000);
  });
});

describe("annulation", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  const booking = (hoursAhead: number) => ({ total: 10000, labour: 8000, startAt: new Date(now.getTime() + hoursAhead * HOUR) });
  it("client plus de 24 h avant : 100 % remboursé, frais compris", () => {
    expect(cancelOutcome("CLIENT", booking(48), now)).toMatchObject({ allowed: true, refund: 10000, providerCompensation: 0 });
  });
  it("client moins de 24 h avant : 30 % de la main-d'œuvre au prestataire", () => {
    expect(cancelOutcome("CLIENT", booking(5), now)).toMatchObject({ allowed: true, refund: 7600, providerCompensation: 2400 });
  });
  it("prestataire : toujours 100 % remboursé", () => {
    expect(cancelOutcome("PROVIDER", booking(2), now).refund).toBe(10000);
  });
  it("mission commencée : passer par un signalement", () => {
    expect(cancelOutcome("CLIENT", booking(-1), now).allowed).toBe(false);
  });
});

describe("protection et confiance", () => {
  it("masque numéros guyanais et e-mails", () => {
    expect(maskContacts("Appelle-moi au 0694 12 34 56").text).toBe("Appelle-moi au [coordonnée masquée]");
    expect(maskContacts("ou +594 694 12.34.56").masked).toBe(true);
    expect(maskContacts("mon mail : jean.dupont@gmail.com").text).toContain("[coordonnée masquée]");
  });
  it("ne masque pas les petits nombres", () => {
    expect(maskContacts("Je viens à 14 h pour 3 splits, 120 m²").masked).toBe(false);
  });
  it("fiabilité : absences comptées double, null sous 3 missions", () => {
    expect(reliability(2, 0, 0)).toBeNull();
    expect(reliability(10, 0, 0)).toBe(100);
    expect(reliability(9, 1, 0)).toBe(90);
    expect(reliability(9, 0, 1)).toBe(82);
  });
  it("avis en double aveugle", () => {
    const done = new Date("2026-12-01T12:00:00Z");
    const now = new Date("2026-12-02T12:00:00Z");
    expect(reviewPublishDate(done, false, now).getTime()).toBe(done.getTime() + 14 * DAY);
    expect(reviewPublishDate(done, true, now)).toEqual(now);
  });
});

describe("géographie guyanaise", () => {
  it("distance routière Cayenne – Kourou ≈ 60-90 km", () => {
    const d = communeDistanceKm("Cayenne", "Kourou")!;
    expect(d).toBeGreaterThan(50);
    expect(d).toBeLessThan(100);
  });
  it("les communes du fleuve ne sont servies que localement", () => {
    expect(canServe({ commune: "Cayenne", serviceCommunes: [], radiusKm: 500 }, "Maripasoula")).toBe(false);
    expect(canServe({ commune: "Maripasoula", serviceCommunes: [], radiusKm: 0 }, "Maripasoula")).toBe(true);
    expect(canServe({ commune: "Maripasoula", serviceCommunes: ["Papaïchton"], radiusKm: 0 }, "Papaïchton")).toBe(true);
  });
  it("rayon d'intervention", () => {
    expect(canServe({ commune: "Cayenne", serviceCommunes: [], radiusKm: 25 }, "Matoury")).toBe(true);
    expect(canServe({ commune: "Cayenne", serviceCommunes: [], radiusKm: 25 }, "Saint-Laurent-du-Maroni")).toBe(false);
  });
});

describe("divers", () => {
  it("IBAN : clé de contrôle", () => {
    expect(ibanIsValid("FR76 3000 6000 0112 3456 7890 189")).toBe(true);
    expect(ibanIsValid("FR76 3000 6000 0112 3456 7890 188")).toBe(false);
  });
  it("heure de Cayenne (UTC-3)", () => {
    expect(startOf("2026-12-10", "MATIN").toISOString()).toBe("2026-12-10T11:00:00.000Z");
    expect(todayLocal(new Date("2026-12-10T02:00:00Z"))).toBe("2026-12-09");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("données extrêmes (break-ui)", () => {
  it("initiales robustes", () => {
    expect(initials("🦊 Fox", "Lindqvist")).toBe("FL");
    expect(initials("Christopher Alexander", "Montgomery III")).toBe("CM");
    expect(initials("Đặng Thị Ngọc", "Hân")).toBe("ĐH");
    expect(initials("  Sam ", "  Lee ")).toBe("SL");
    expect(initials("🦊", "")).toBe("?");
  });
  it("pluriels", () => {
    expect(plural(0, "mission")).toBe("0 mission");
    expect(plural(1, "mission")).toBe("1 mission");
    expect(plural(4, "mission")).toBe("4 missions");
  });
});
