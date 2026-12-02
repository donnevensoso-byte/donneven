// Données géographiques de la Guyane (973). Coordonnées approximatives des bourgs,
// utilisées pour calculer les distances entre le client et le prestataire.

export type Commune = {
  name: string;
  lat: number;
  lng: number;
  /** false pour les communes de l'intérieur non reliées par la route (fleuve ou avion) */
  roadAccess?: boolean;
};

export const COMMUNES: Commune[] = [
      { name: "Apatou", lat: 5.155, lng: -54.343 },
      { name: "Awala-Yalimapo", lat: 5.743, lng: -53.93 },
      { name: "Camopi", lat: 3.164, lng: -52.333, roadAccess: false },
      { name: "Cayenne", lat: 4.933, lng: -52.33 },
      { name: "Grand-Santi", lat: 4.257, lng: -54.38, roadAccess: false },
      { name: "Iracoubo", lat: 5.481, lng: -53.205 },
      { name: "Kourou", lat: 5.16, lng: -52.65 },
      { name: "Macouria", lat: 4.98, lng: -52.47 },
      { name: "Mana", lat: 5.66, lng: -53.778 },
      { name: "Maripasoula", lat: 3.64, lng: -54.03, roadAccess: false },
      { name: "Matoury", lat: 4.848, lng: -52.329 },
      { name: "Montsinéry-Tonnegrande", lat: 4.894, lng: -52.495 },
      { name: "Ouanary", lat: 4.214, lng: -51.666, roadAccess: false },
      { name: "Papaïchton", lat: 3.8, lng: -54.15, roadAccess: false },
      { name: "Régina", lat: 4.317, lng: -52.133 },
      { name: "Rémire-Montjoly", lat: 4.917, lng: -52.276 },
      { name: "Roura", lat: 4.728, lng: -52.326 },
      { name: "Saint-Élie", lat: 4.823, lng: -53.288, roadAccess: false },
      { name: "Saint-Georges", lat: 3.893, lng: -51.805 },
      { name: "Saint-Laurent-du-Maroni", lat: 5.498, lng: -54.032 },
      { name: "Saül", lat: 3.622, lng: -53.207, roadAccess: false },
      { name: "Sinnamary", lat: 5.377, lng: -52.957 },
];

export const COMMUNE_NAMES = COMMUNES.map((c) => c.name);

/** Grands bassins de vie, pour regrouper l'offre et l'affichage. */
export const BASSINS: { name: string; communes: string[] }[] = [
  { name: "Île de Cayenne", communes: ["Cayenne", "Rémire-Montjoly", "Matoury"] },
  { name: "Centre littoral", communes: ["Macouria", "Montsinéry-Tonnegrande", "Roura", "Kourou", "Sinnamary", "Iracoubo", "Saint-Élie"] },
  { name: "Ouest guyanais", communes: ["Saint-Laurent-du-Maroni", "Mana", "Awala-Yalimapo", "Apatou"] },
  { name: "Est guyanais", communes: ["Régina", "Saint-Georges", "Ouanary", "Camopi"] },
  { name: "Fleuve et intérieur", communes: ["Maripasoula", "Grand-Santi", "Papaïchton", "Saül"] },
];

export function findCommune(name: string | null | undefined): Commune | undefined {
  return COMMUNES.find((c) => c.name === name);
}

export function bassinOf(name: string): string {
  return BASSINS.find((b) => b.communes.includes(name))?.name ?? "Guyane";
}

/** Distance à vol d'oiseau en km (formule de haversine). */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distance routière estimée entre deux communes (vol d'oiseau × 1,3, routes guyanaises sinueuses). */
export function communeDistanceKm(from: string, to: string): number | null {
  const a = findCommune(from);
  const b = findCommune(to);
  if (!a || !b) return null;
  if (a.name === b.name) return 0;
  return Math.round(distanceKm(a, b) * 1.3);
}

/**
 * Un prestataire peut-il intervenir dans cette commune ?
 * Les communes sans accès routier ne sont servies que par des prestataires qui y habitent
 * ou qui les ont explicitement ajoutées à leur zone.
 */
export function canServe(provider: { commune: string; serviceCommunes: string[]; radiusKm: number }, commune: string): boolean {
  if (provider.commune === commune || provider.serviceCommunes.includes(commune)) return true;
  const target = findCommune(commune);
  if (!target || target.roadAccess === false) return false;
  const d = communeDistanceKm(provider.commune, commune);
  return d !== null && d <= provider.radiusKm;
}

export const LANGUAGES: { code: string; label: string }[] = [
  { code: "fr", label: "Français" },
  { code: "gcr", label: "Créole guyanais" },
  { code: "pt", label: "Portugais (Brésil)" },
  { code: "srn", label: "Sranan tongo / Nenge" },
  { code: "es", label: "Espagnol" },
  { code: "en", label: "Anglais" },
  { code: "ht", label: "Créole haïtien" },
  { code: "hmn", label: "Hmong" },
  { code: "nl", label: "Néerlandais" },
];

export function languageLabel(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

export const TIME_ZONE = "America/Cayenne"; // UTC-3, pas d'heure d'été
