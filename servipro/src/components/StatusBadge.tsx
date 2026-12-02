const BOOKING: Record<string, [string, string]> = {
  PENDING_PAYMENT: ["À payer", "bg-amber-100 text-amber-800"],
  CONFIRMED: ["Confirmée", "bg-brand-100 text-brand-800"],
  DONE_BY_PROVIDER: ["À valider", "bg-sky-100 text-sky-800"],
  COMPLETED: ["Terminée", "bg-slate-100 text-slate-700"],
  DISPUTED: ["Litige en cours", "bg-red-100 text-red-700"],
  CANCELLED: ["Annulée", "bg-slate-100 text-slate-500"],
};
const JOB: Record<string, [string, string]> = {
  OPEN: ["En ligne", "bg-brand-100 text-brand-800"],
  BOOKED: ["Réservée", "bg-sky-100 text-sky-800"],
  DONE: ["Terminée", "bg-slate-100 text-slate-700"],
  CANCELLED: ["Annulée", "bg-slate-100 text-slate-500"],
  EXPIRED: ["Expirée", "bg-slate-100 text-slate-500"],
};
const OFFER: Record<string, [string, string]> = {
  PENDING: ["En attente", "bg-amber-100 text-amber-800"],
  ACCEPTED: ["Acceptée", "bg-brand-100 text-brand-800"],
  DECLINED: ["Déclinée", "bg-slate-100 text-slate-500"],
  WITHDRAWN: ["Retirée", "bg-slate-100 text-slate-500"],
};

export function StatusBadge({ status, kind = "booking" }: { status: string; kind?: "booking" | "job" | "offer" }) {
  const map = kind === "job" ? JOB : kind === "offer" ? OFFER : BOOKING;
  const [label, tone] = map[status] ?? [status, "bg-slate-100"];
  return <span className={`chip shrink-0 whitespace-nowrap ${tone}`}>{label}</span>;
}
