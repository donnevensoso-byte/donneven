// Statuts dans le système neutre + vert : vert détouré = en ordre, carbone = action attendue,
// voile = terminé ou inactif, rouge = litige.
const OK = "border border-vert bg-papier text-vert-texte";
const ACTION = "bg-carbon text-white";
const NEUTRE = "bg-voile text-graphite";
const LITIGE = "border border-alerte-500 bg-papier text-alerte-600";

const BOOKING: Record<string, [string, string]> = {
  PENDING_PAYMENT: ["À payer", ACTION],
  CONFIRMED: ["Confirmée", OK],
  DONE_BY_PROVIDER: ["À valider", ACTION],
  COMPLETED: ["Terminée", NEUTRE],
  DISPUTED: ["Litige en cours", LITIGE],
  CANCELLED: ["Annulée", NEUTRE],
};
const JOB: Record<string, [string, string]> = {
  OPEN: ["En ligne", OK],
  BOOKED: ["Réservée", OK],
  DONE: ["Terminée", NEUTRE],
  CANCELLED: ["Annulée", NEUTRE],
  EXPIRED: ["Expirée", NEUTRE],
};
const OFFER: Record<string, [string, string]> = {
  PENDING: ["En attente", ACTION],
  ACCEPTED: ["Acceptée", OK],
  DECLINED: ["Déclinée", NEUTRE],
  WITHDRAWN: ["Retirée", NEUTRE],
};

export function StatusBadge({ status, kind = "booking" }: { status: string; kind?: "booking" | "job" | "offer" }) {
  const map = kind === "job" ? JOB : kind === "offer" ? OFFER : BOOKING;
  const [label, tone] = map[status] ?? [status, "bg-voile"];
  return <span className={`chip shrink-0 whitespace-nowrap ${tone}`}>{label}</span>;
}
