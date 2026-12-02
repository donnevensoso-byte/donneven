export function euros(cents: number, opts: { decimals?: boolean } = {}): string {
  const decimals = opts.decimals ?? cents % 100 !== 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(cents / 100);
}

export function plural(n: number, singular: string, pluralForm = `${singular}s`): string {
  return `${n} ${n > 1 ? pluralForm : singular}`;
}

const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv"]);

/** Première lettre d'un texte, en ignorant emoji et ponctuation (« 🦊 Fox » → « F »). */
function firstLetter(text: string): string {
  return text.match(/\p{L}/u)?.[0] ?? "";
}

/** Initiales prénom + nom, robustes aux emoji, aux suffixes (III, Jr) et aux espaces superflus. */
export function initials(firstName: string, lastName: string): string {
  const last = lastName.trim().split(/\s+/).filter((w) => !SUFFIXES.has(w.replace(/\./g, "").toLowerCase()));
  const value = `${firstLetter(firstName)}${firstLetter(last.join(" "))}`.toLocaleUpperCase("fr-FR");
  return value || "?";
}

export function vehicleName(v: { make: string; model: string }): string {
  return `${v.make} ${v.model}`;
}

export function splitList(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
