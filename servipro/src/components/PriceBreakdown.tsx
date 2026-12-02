import { euros } from "@/lib/format";
import { formatDuration } from "@/lib/estimate";
import { PROVIDER_COMMISSION_RATE } from "@/lib/pricing";
import { APP_NAME } from "@/lib/constants";

type Q = {
  hourlyRate: number;
  minutes: number;
  labour: number;
  travelFee: number;
  materialsFee: number;
  clientFee: number;
  total: number;
  commission: number;
  providerPayout: number;
  taxCredit: number;
};

/** Détail du prix, identique pour le client et le prestataire : aucune commission cachée. */
export function PriceBreakdown({ q, view, serenity }: { q: Q; view: "client" | "provider" | "both"; serenity?: boolean }) {
  return (
    <dl className="space-y-1.5 text-sm">
      <Row label={`Main-d'œuvre · ${euros(q.hourlyRate)}/h × ${formatDuration(q.minutes)}`} value={euros(q.labour)} />
      {q.travelFee > 0 && <Row label="Déplacement" value={euros(q.travelFee)} />}
      {q.materialsFee > 0 && <Row label="Fournitures (sans commission)" value={euros(q.materialsFee)} />}
      {view !== "provider" && (
        <Row label={serenity ? "Frais de service · Pass Sérénité" : "Frais de service client (8 %)"} value={q.clientFee === 0 ? "Offerts" : euros(q.clientFee)} />
      )}
      {view !== "provider" && (
        <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
          <dt>Total payé</dt>
          <dd>{euros(q.total)}</dd>
        </div>
      )}
      {view !== "provider" && q.taxCredit > 0 && (
        <div className="flex justify-between rounded-lg bg-emerald-50 px-2 py-1.5 text-emerald-800">
          <dt>Après crédit d&apos;impôt de 50 %</dt>
          <dd className="font-bold">{euros(q.total - q.taxCredit)}</dd>
        </div>
      )}
      {view !== "client" && (
        <>
          <Row label={`Commission ${APP_NAME} (${Math.round(PROVIDER_COMMISSION_RATE * 100)} % de la main-d'œuvre)`} value={`− ${euros(q.commission)}`} muted />
          <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-brand-700">
            <dt>Versé au prestataire</dt>
            <dd>{euros(q.providerPayout)}</dd>
          </div>
        </>
      )}
    </dl>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${muted ? "text-slate-500" : ""}`}>
      <dt>{label}</dt>
      <dd className="shrink-0 font-medium">{value}</dd>
    </div>
  );
}
