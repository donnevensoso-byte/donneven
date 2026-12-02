// Toutes les dates métier sont exprimées à l'heure de Cayenne (UTC-3, pas d'heure d'été).
export const OFFSET = "-03:00";

export const TIME_SLOTS = [
  { id: "MATIN", label: "Matin (8 h – 12 h)", hour: 8 },
  { id: "MIDI", label: "Midi (12 h – 14 h)", hour: 12 },
  { id: "APRES_MIDI", label: "Après-midi (14 h – 18 h)", hour: 14 },
  { id: "SOIR", label: "Soir (18 h – 21 h)", hour: 18 },
  { id: "FLEXIBLE", label: "Horaire flexible", hour: 9 },
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number]["id"];
export const TIME_SLOT_IDS = TIME_SLOTS.map((s) => s.id) as [TimeSlot, ...TimeSlot[]];

export function slotLabel(id: string): string {
  return TIME_SLOTS.find((s) => s.id === id)?.label ?? id;
}

/** Début de mission (instant UTC) pour une date locale et un créneau. */
export function startOf(date: string, slot: string): Date {
  const hour = TIME_SLOTS.find((s) => s.id === slot)?.hour ?? 9;
  return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00${OFFSET}`);
}

/** Date du jour à Cayenne, au format AAAA-MM-JJ. */
export function todayLocal(now = new Date()): string {
  return new Date(now.getTime() - 3 * 3600_000).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { timeZone: "America/Cayenne", ...opts });

export function formatDay(date: string | Date): string {
  const d = typeof date === "string" ? new Date(`${date}T12:00:00${OFFSET}`) : date;
  return fmt({ weekday: "long", day: "numeric", month: "long" }).format(d);
}

export function formatDateTime(d: Date): string {
  return fmt({ weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

export function formatShort(d: Date): string {
  return fmt({ day: "numeric", month: "short", year: "numeric" }).format(d);
}

export function timeAgo(d: Date, now = new Date()): string {
  const s = Math.round((now.getTime() - d.getTime()) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  const days = Math.floor(s / 86400);
  return days === 1 ? "hier" : `il y a ${days} jours`;
}

export const RECURRENCES = [
  { id: "NONE", label: "Une seule fois" },
  { id: "WEEKLY", label: "Chaque semaine" },
  { id: "BIWEEKLY", label: "Toutes les deux semaines" },
  { id: "MONTHLY", label: "Chaque mois" },
] as const;
export const RECURRENCE_IDS = RECURRENCES.map((r) => r.id) as [string, ...string[]];
export function recurrenceLabel(id: string) {
  return RECURRENCES.find((r) => r.id === id)?.label ?? id;
}
