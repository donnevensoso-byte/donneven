import { getCategory, normalizeAnswers, type CategoryId } from "./categories";

export type Estimate = {
  /** durée estimée en minutes, arrondie à la demi-heure */
  minutes: number;
  /** nombre de personnes conseillé */
  helpers: number;
  note?: string;
};

/** Arrondi à la demi-heure supérieure (avec une petite tolérance) : mieux vaut ne pas sous-estimer. */
const roundHalfHour = (hours: number) => Math.max(30, Math.ceil(hours * 2 - 0.1) * 30);

/**
 * Estime la durée d'une prestation à partir des réponses du formulaire intelligent.
 * Les barèmes sont volontairement simples et lisibles : ils servent de base de discussion,
 * le prestataire peut proposer une autre durée dans son offre.
 */
export function estimate(categoryId: CategoryId, subcategory: string | null, raw: Record<string, unknown>): Estimate {
  const category = getCategory(categoryId);
  if (!category) throw new Error(`Catégorie inconnue : ${categoryId}`);
  const a = normalizeAnswers(category, raw);
  const n = (k: string) => Number(a[k]);
  const b = (k: string) => a[k] === true;

  switch (categoryId) {
    case "menage": {
      let h = n("surface") / 30 + Math.max(0, n("sdb") - 1) * 0.5;
      if (subcategory === "grand-menage") h *= 1.6;
      if (b("repassage") || subcategory === "repassage") h += 1;
      if (b("jalousies") || subcategory === "vitres") h += 1;
      return { minutes: roundHalfHour(Math.max(2, h)), helpers: h > 7 ? 2 : 1 };
    }
    case "bricolage": {
      const h = n("taches") * 0.75 + n("peinture") / 10;
      return {
        minutes: roundHalfHour(Math.max(1, h)),
        helpers: 1,
        note: b("fournitures") ? undefined : "Les fournitures seront ajoutées par le prestataire dans son offre.",
      };
    }
    case "jardinage": {
      const factor = { courte: 1, moyenne: 1.6, haute: 2.5 }[String(a.hauteur)] ?? 1.6;
      let h = (n("surface") / 400) * factor + n("palmiers") * 0.75;
      if (b("evacuation")) h += 1;
      return { minutes: roundHalfHour(Math.max(2, h)), helpers: h > 8 ? 2 : 1 };
    }
    case "climatisation":
      return { minutes: roundHalfHour(Math.max(1, n("splits") * 0.75)), helpers: 1 };
    case "haute-pression":
      return { minutes: roundHalfHour(Math.max(1.5, n("surface") / 25)), helpers: 1 };
    case "demenagement": {
      const base = { studio: 3, t2: 4, t3: 5, t4: 6.5, maison: 8 }[String(a.logement)] ?? 4;
      const h = base + n("etages") * 0.5;
      const helpers = ["t3", "t4", "maison"].includes(String(a.logement)) ? 2 : 1;
      return {
        minutes: roundHalfHour(h),
        helpers,
        note: b("camion") ? "Un utilitaire est demandé : le prestataire indiquera son coût en frais annexes." : undefined,
      };
    }
    case "garde-enfants":
      return { minutes: roundHalfHour(n("heures")), helpers: n("enfants") > 3 ? 2 : 1 };
    case "cours":
    case "aide-seniors":
      return { minutes: roundHalfHour(n("heures")), helpers: 1 };
    case "animaux": {
      const h = (n("visites") * 0.5) * (1 + 0.25 * (n("animaux") - 1));
      return { minutes: roundHalfHour(h), helpers: 1 };
    }
    case "informatique":
      return { minutes: roundHalfHour(Math.max(1, n("taches"))), helpers: 1 };
  }
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
}
