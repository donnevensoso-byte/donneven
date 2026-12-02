// Tarification de la plateforme : tout est affiché des deux côtés, sans frais cachés.
//  - Client : frais de service de 8 % (2 € minimum, 25 € maximum), 0 € avec le Pass Sérénité.
//  - Prestataire : commission de 12 % prélevée sur la main-d'œuvre uniquement
//    (jamais sur les frais de déplacement ni sur les fournitures).

export const CLIENT_FEE_RATE = 0.08;
export const CLIENT_FEE_MIN = 200;
export const CLIENT_FEE_MAX = 2500;
export const PROVIDER_COMMISSION_RATE = 0.12;
export const TAX_CREDIT_RATE = 0.5;
export const SERENITY_MONTHLY_PRICE = 790;

/** Frais de déplacement conseillés : 10 km offerts, puis 0,35 €/km, plafonnés à 40 €. */
export const FREE_TRAVEL_KM = 10;
export const TRAVEL_RATE_PER_KM = 35;
export const TRAVEL_FEE_MAX = 4000;

export type QuoteInput = {
  hourlyRate: number;
  minutes: number;
  travelFee?: number;
  materialsFee?: number;
  /** le client a un Pass Sérénité actif */
  serenity?: boolean;
  /** catégorie éligible ET prestataire déclaré services à la personne */
  taxCreditEligible?: boolean;
};

export type Quote = {
  labour: number;
  travelFee: number;
  materialsFee: number;
  /** montant dû au prestataire avant commission */
  subtotal: number;
  clientFee: number;
  /** ce que paie le client */
  total: number;
  commission: number;
  /** ce que reçoit le prestataire */
  providerPayout: number;
  /** crédit d'impôt estimé (50 % de la main-d'œuvre et des frais de service) */
  taxCredit: number;
  /** coût réel pour le client après crédit d'impôt */
  netCost: number;
};

export function clientFee(subtotal: number, serenity = false): number {
  if (serenity || subtotal <= 0) return 0;
  return Math.min(CLIENT_FEE_MAX, Math.max(CLIENT_FEE_MIN, Math.round(subtotal * CLIENT_FEE_RATE)));
}

export function quote(input: QuoteInput): Quote {
  const labour = Math.round((input.hourlyRate * input.minutes) / 60);
  const travelFee = Math.max(0, input.travelFee ?? 0);
  const materialsFee = Math.max(0, input.materialsFee ?? 0);
  const subtotal = labour + travelFee + materialsFee;
  const fee = clientFee(subtotal, input.serenity);
  const commission = Math.round(labour * PROVIDER_COMMISSION_RATE);
  const total = subtotal + fee;
  const taxCredit = input.taxCreditEligible ? Math.round((labour + travelFee + fee) * TAX_CREDIT_RATE) : 0;
  return {
    labour,
    travelFee,
    materialsFee,
    subtotal,
    clientFee: fee,
    total,
    commission,
    providerPayout: subtotal - commission,
    taxCredit,
    netCost: total - taxCredit,
  };
}

export function suggestedTravelFee(distanceKm: number | null): number {
  if (distanceKm === null || distanceKm <= FREE_TRAVEL_KM) return 0;
  const raw = (distanceKm - FREE_TRAVEL_KM) * TRAVEL_RATE_PER_KM;
  return Math.min(TRAVEL_FEE_MAX, Math.round(raw / 50) * 50);
}

/** Âge en années révolues à une date donnée. */
export function ageAt(birthDate: Date, at = new Date()): number {
  let age = at.getUTCFullYear() - birthDate.getUTCFullYear();
  const m = at.getUTCMonth() - birthDate.getUTCMonth();
  if (m < 0 || (m === 0 && at.getUTCDate() < birthDate.getUTCDate())) age--;
  return age;
}
