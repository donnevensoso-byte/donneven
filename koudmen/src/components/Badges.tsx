import { BadgeCheck, Landmark, MapPinHouse, ShieldCheck } from "lucide-react";
import { verificationLevel } from "@/lib/queries";

type V = { idStatus: string; addressStatus: string; bankStatus: string; sapDeclared?: boolean };

export function VerifiedBadge({ user }: { user: V }) {
  const level = verificationLevel(user);
  if (level === 0) return null;
  return (
    <span className={`chip ${level === 3 ? "bg-foret-100 text-foret-800" : "bg-slate-100"}`} title="Identité, adresse et compte bancaire">
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
      {level === 3 ? "Vérifié" : `Vérifié ${level}/3`}
    </span>
  );
}

export function VerificationList({ user }: { user: V }) {
  const items = [
    { ok: user.idStatus === "VERIFIED", label: "Identité vérifiée", Icon: ShieldCheck },
    { ok: user.addressStatus === "VERIFIED", label: "Adresse vérifiée", Icon: MapPinHouse },
    { ok: user.bankStatus === "VERIFIED", label: "Compte bancaire vérifié", Icon: Landmark },
  ];
  return (
    <ul className="space-y-1.5 text-sm">
      {items.map(({ ok, label, Icon }) => (
        <li key={label} className={`flex items-center gap-2 ${ok ? "text-foret-800" : "text-slate-400 line-through"}`}>
          <Icon className="h-4 w-4" aria-hidden /> {label}
        </li>
      ))}
      {user.sapDeclared && (
        <li className="flex items-center gap-2 text-soleil-600">
          <BadgeCheck className="h-4 w-4" aria-hidden /> Déclaré services à la personne
        </li>
      )}
    </ul>
  );
}

export function ReliabilityChip({ value }: { value: number | null }) {
  if (value === null) return null;
  const tone = value >= 95 ? "bg-foret-50 text-foret-800" : value >= 85 ? "bg-soleil-50 text-soleil-600" : "bg-red-50 text-red-700";
  return <span className={`chip ${tone}`} title="Missions honorées sur missions acceptées">Fiabilité {value} %</span>;
}
