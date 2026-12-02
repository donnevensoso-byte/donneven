// Catalogue des services. Les questions de chaque catégorie alimentent l'estimateur
// d'heures (src/lib/estimate.ts) : le client sait combien de temps et combien d'argent
// prévoir avant même de recevoir une offre.

export type Question =
  | { id: string; type: "number"; label: string; unit?: string; min: number; max: number; step?: number; default: number }
  | { id: string; type: "select"; label: string; options: { value: string; label: string }[]; default: string }
  | { id: string; type: "checkbox"; label: string; default: boolean };

export type CategoryId =
  | "menage"
  | "bricolage"
  | "jardinage"
  | "climatisation"
  | "haute-pression"
  | "demenagement"
  | "garde-enfants"
  | "cours"
  | "aide-seniors"
  | "animaux"
  | "informatique";

export type Category = {
  id: CategoryId;
  name: string;
  /** nom de l'icône Lucide (voir components/CategoryIcon) */
  icon: string;
  tone: string;
  pitch: string;
  /** plancher horaire en centimes : aucune offre en dessous (lutte contre le dumping) */
  minHourly: number;
  /** tarif horaire conseillé en centimes */
  suggestedHourly: number;
  /** éligible au crédit d'impôt « services à la personne » (si le prestataire est déclaré SAP) */
  sap: boolean;
  /** avertissement réglementaire éventuel */
  notice?: string;
  subcategories: { id: string; name: string }[];
  questions: Question[];
};

export const CATEGORIES: Category[] = [
  {
    id: "menage",
    name: "Ménage",
    icon: "SprayCan",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Ménage régulier, grand ménage de fin de bail, repassage, jalousies.",
    minHourly: 1500,
    suggestedHourly: 1900,
    sap: true,
    subcategories: [
      { id: "menage-regulier", name: "Ménage régulier" },
      { id: "grand-menage", name: "Grand ménage / fin de bail" },
      { id: "repassage", name: "Repassage" },
      { id: "vitres", name: "Vitres et jalousies" },
    ],
    questions: [
      { id: "surface", type: "number", label: "Surface du logement", unit: "m²", min: 10, max: 400, step: 5, default: 60 },
      { id: "sdb", type: "number", label: "Salles de bain", min: 0, max: 6, default: 1 },
      { id: "repassage", type: "checkbox", label: "Repassage à prévoir", default: false },
      { id: "jalousies", type: "checkbox", label: "Nettoyer les jalousies et les vitres", default: false },
    ],
  },
  {
    id: "bricolage",
    name: "Bricolage",
    icon: "Hammer",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Montage de meubles, fixations, moustiquaires, petite plomberie, peinture.",
    minHourly: 1800,
    suggestedHourly: 2500,
    sap: true,
    subcategories: [
      { id: "montage-meuble", name: "Montage de meubles" },
      { id: "fixation", name: "Fixations (étagères, TV, tringles)" },
      { id: "moustiquaires", name: "Pose de moustiquaires" },
      { id: "petite-plomberie", name: "Petite plomberie" },
      { id: "petite-electricite", name: "Petite électricité" },
      { id: "peinture", name: "Peinture" },
    ],
    questions: [
      { id: "taches", type: "number", label: "Nombre de petites tâches", min: 1, max: 15, default: 2 },
      { id: "peinture", type: "number", label: "Surface à peindre (0 si aucune)", unit: "m²", min: 0, max: 300, step: 5, default: 0 },
      { id: "fournitures", type: "checkbox", label: "J'ai déjà les fournitures", default: true },
    ],
  },
  {
    id: "jardinage",
    name: "Jardinage & débroussaillage",
    icon: "TreePalm",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Tonte, débroussaillage, taille de haies, palmiers et cocotiers, évacuation.",
    minHourly: 1800,
    suggestedHourly: 2300,
    sap: true,
    subcategories: [
      { id: "tonte", name: "Tonte de pelouse" },
      { id: "debroussaillage", name: "Débroussaillage" },
      { id: "taille-haie", name: "Taille de haies" },
      { id: "palmiers", name: "Palmiers et cocotiers" },
      { id: "evacuation", name: "Évacuation des déchets verts" },
    ],
    questions: [
      { id: "surface", type: "number", label: "Surface du terrain", unit: "m²", min: 20, max: 10000, step: 10, default: 300 },
      {
        id: "hauteur",
        type: "select",
        label: "Hauteur de la végétation",
        options: [
          { value: "courte", label: "Courte (entretien)" },
          { value: "moyenne", label: "Moyenne (20 à 50 cm)" },
          { value: "haute", label: "Haute (friche, plus de 50 cm)" },
        ],
        default: "moyenne",
      },
      { id: "palmiers", type: "number", label: "Palmiers ou cocotiers à tailler", min: 0, max: 30, default: 0 },
      { id: "evacuation", type: "checkbox", label: "Évacuer les déchets verts", default: false },
    ],
  },
  {
    id: "climatisation",
    name: "Entretien climatisation",
    icon: "AirVent",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Nettoyage des splits, filtres et évacuations : moins de moisissures, moins de facture.",
    minHourly: 2500,
    suggestedHourly: 3500,
    sap: false,
    notice:
      "L'installation et la recharge en gaz sont réservées aux professionnels titulaires d'une attestation de capacité (fluides frigorigènes). Les prestataires de la plateforme proposent le nettoyage et l'entretien courant.",
    subcategories: [
      { id: "nettoyage-split", name: "Nettoyage de splits" },
      { id: "entretien-annuel", name: "Entretien annuel" },
    ],
    questions: [{ id: "splits", type: "number", label: "Nombre de splits", min: 1, max: 12, default: 2 }],
  },
  {
    id: "haute-pression",
    name: "Nettoyage haute pression",
    icon: "Droplets",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Terrasses, toitures, façades et gouttières : adieu les mousses de la saison des pluies.",
    minHourly: 2000,
    suggestedHourly: 2700,
    sap: false,
    subcategories: [
      { id: "terrasse", name: "Terrasse" },
      { id: "toiture", name: "Toiture" },
      { id: "facade", name: "Façade" },
      { id: "gouttieres", name: "Gouttières" },
    ],
    questions: [{ id: "surface", type: "number", label: "Surface à nettoyer", unit: "m²", min: 5, max: 1000, step: 5, default: 50 }],
  },
  {
    id: "demenagement",
    name: "Déménagement",
    icon: "Truck",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Bras en plus, utilitaire, manutention : de Cayenne à Saint-Laurent.",
    minHourly: 1800,
    suggestedHourly: 2400,
    sap: false,
    subcategories: [
      { id: "aide-demenagement", name: "Aide au déménagement" },
      { id: "transport", name: "Transport avec utilitaire" },
      { id: "manutention", name: "Manutention ponctuelle" },
    ],
    questions: [
      {
        id: "logement",
        type: "select",
        label: "Type de logement",
        options: [
          { value: "studio", label: "Studio" },
          { value: "t2", label: "T2" },
          { value: "t3", label: "T3" },
          { value: "t4", label: "T4 et plus" },
          { value: "maison", label: "Maison" },
        ],
        default: "t2",
      },
      { id: "etages", type: "number", label: "Étages sans ascenseur", min: 0, max: 10, default: 0 },
      { id: "camion", type: "checkbox", label: "Le prestataire doit fournir un utilitaire", default: false },
    ],
  },
  {
    id: "garde-enfants",
    name: "Garde d'enfants",
    icon: "Baby",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Baby-sitting, sorties d'école, mercredis et vacances scolaires.",
    minHourly: 1300,
    suggestedHourly: 1500,
    sap: true,
    subcategories: [
      { id: "babysitting", name: "Baby-sitting" },
      { id: "sortie-ecole", name: "Sortie d'école" },
      { id: "garde-reguliere", name: "Garde régulière" },
    ],
    questions: [
      { id: "heures", type: "number", label: "Durée de la garde", unit: "h", min: 1, max: 12, step: 0.5, default: 3 },
      { id: "enfants", type: "number", label: "Nombre d'enfants", min: 1, max: 6, default: 1 },
    ],
  },
  {
    id: "cours",
    name: "Cours particuliers",
    icon: "GraduationCap",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Soutien scolaire, langues, musique, préparation aux examens.",
    minHourly: 1800,
    suggestedHourly: 2200,
    sap: true,
    subcategories: [
      { id: "maths", name: "Mathématiques" },
      { id: "francais", name: "Français" },
      { id: "anglais", name: "Anglais" },
      { id: "aide-devoirs", name: "Aide aux devoirs" },
      { id: "musique", name: "Musique" },
    ],
    questions: [
      { id: "heures", type: "number", label: "Durée du cours", unit: "h", min: 1, max: 4, step: 0.5, default: 1.5 },
      {
        id: "niveau",
        type: "select",
        label: "Niveau",
        options: [
          { value: "primaire", label: "Primaire" },
          { value: "college", label: "Collège" },
          { value: "lycee", label: "Lycée" },
          { value: "superieur", label: "Supérieur / adulte" },
        ],
        default: "college",
      },
    ],
  },
  {
    id: "aide-seniors",
    name: "Aide aux seniors",
    icon: "HandHeart",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Compagnie, courses, rendez-vous médicaux, démarches administratives.",
    minHourly: 1500,
    suggestedHourly: 1800,
    sap: true,
    subcategories: [
      { id: "compagnie", name: "Compagnie et promenade" },
      { id: "courses", name: "Courses et repas" },
      { id: "administratif", name: "Aide administrative" },
    ],
    questions: [{ id: "heures", type: "number", label: "Durée de l'intervention", unit: "h", min: 1, max: 10, step: 0.5, default: 2 }],
  },
  {
    id: "animaux",
    name: "Garde d'animaux",
    icon: "PawPrint",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Promenades, visites à domicile et garde pendant vos voyages en métropole.",
    minHourly: 1300,
    suggestedHourly: 1600,
    sap: false,
    subcategories: [
      { id: "promenade", name: "Promenade" },
      { id: "visite", name: "Visites à domicile" },
      { id: "garde-domicile", name: "Garde pendant les vacances" },
    ],
    questions: [
      { id: "animaux", type: "number", label: "Nombre d'animaux", min: 1, max: 8, default: 1 },
      { id: "visites", type: "number", label: "Nombre de visites ou de promenades", min: 1, max: 60, default: 2 },
    ],
  },
  {
    id: "informatique",
    name: "Informatique",
    icon: "Laptop",
    tone: "bg-brand-50 text-brand-700",
    pitch: "Dépannage, box internet, imprimante, initiation et démarches en ligne.",
    minHourly: 2000,
    suggestedHourly: 2800,
    sap: true,
    subcategories: [
      { id: "depannage", name: "Dépannage ordinateur" },
      { id: "installation", name: "Box, imprimante, TV" },
      { id: "initiation", name: "Initiation au numérique" },
      { id: "demarches", name: "Démarches en ligne (CAF, impôts, ANTS)" },
    ],
    questions: [{ id: "taches", type: "number", label: "Nombre d'appareils ou de démarches", min: 1, max: 10, default: 1 }],
  },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [CategoryId, ...CategoryId[]];

export function getCategory(id: string | null | undefined): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function subcategoryName(categoryId: string, subId: string | null | undefined): string | undefined {
  return getCategory(categoryId)?.subcategories.find((s) => s.id === subId)?.name;
}

export type Answers = Record<string, string | number | boolean>;

/** Complète les réponses manquantes par les valeurs par défaut et borne les nombres. */
export function normalizeAnswers(category: Category, raw: Record<string, unknown>): Answers {
  const out: Answers = {};
  for (const q of category.questions) {
    const v = raw[q.id];
    if (q.type === "number") {
      const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", "."));
      out[q.id] = Number.isFinite(n) && String(v ?? "") !== "" ? Math.min(q.max, Math.max(q.min, n)) : q.default;
    } else if (q.type === "select") {
      out[q.id] = q.options.some((o) => o.value === v) ? String(v) : q.default;
    } else {
      out[q.id] = v === undefined ? q.default : v === true || v === "on" || v === "true";
    }
  }
  return out;
}

/** Résumé lisible des réponses, affiché sur la demande. */
export function describeAnswers(category: Category, answers: Answers): string[] {
  return category.questions.flatMap((q) => {
    const v = answers[q.id];
    if (q.type === "checkbox") return v ? [q.label] : [];
    if (q.type === "select") return [`${q.label} : ${q.options.find((o) => o.value === v)?.label ?? v}`];
    if (v === 0) return [];
    return [`${q.label} : ${String(v).replace(".", ",")}${q.unit ? ` ${q.unit}` : ""}`];
  });
}
