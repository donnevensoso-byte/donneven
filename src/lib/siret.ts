/** Garde uniquement les chiffres d'un SIRET saisi avec espaces ou points. */
export function normalizeSiret(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Vérifie un SIRET : 14 chiffres et clé de Luhn.
 * Exception : les établissements de La Poste (SIREN 356000000), dont la somme des chiffres est un multiple de 5.
 */
export function isValidSiret(value: string): boolean {
  const digits = normalizeSiret(value);
  if (!/^\d{14}$/.test(digits)) return false;
  if (digits.startsWith("356000000")) {
    const sum = [...digits].reduce((s, d) => s + Number(d), 0);
    return sum % 5 === 0;
  }
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    let n = Number(digits[13 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** « 73282932000074 » → « 732 829 320 00074 » */
export function formatSiret(value: string): string {
  const d = normalizeSiret(value);
  return d.length === 14 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9)}` : value;
}
