import Link from "next/link";
import { MapPin } from "lucide-react";
import { Avatar } from "./Avatar";
import { Stars } from "./Stars";
import { ReliabilityChip, VerifiedBadge } from "./Badges";
import { CategoryIcon } from "./CategoryIcon";
import { euros, splitList } from "@/lib/format";
import { getCategory } from "@/lib/categories";
import { languageLabel } from "@/lib/guyane";
import type { ProviderStats } from "@/lib/queries";

type P = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  commune: string;
  headline: string | null;
  languages: string;
  idStatus: string;
  addressStatus: string;
  bankStatus: string;
  sapDeclared: boolean;
  skills: { category: string; hourlyRate: number }[];
  stats: ProviderStats;
};

export function ProviderCard({ p, category }: { p: P; category?: string }) {
  const skill = p.skills.find((s) => s.category === category) ?? p.skills[0];
  return (
    <Link href={`/prestataires/${p.id}`} className="card flex gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <Avatar user={p} size={56} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="font-semibold">{p.firstName} {p.lastName[0]}.</h3>
          <Stars value={p.stats.rating} count={p.stats.reviews} />
        </div>
        <p className="truncate text-sm text-slate-600">{p.headline}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <VerifiedBadge user={p} />
          <ReliabilityChip value={p.stats.reliability} />
          {p.sapDeclared && getCategory(skill?.category)?.sap && <span className="chip bg-emerald-50 text-emerald-800">−50 % crédit d&apos;impôt</span>}
          <span className="chip"><MapPin className="h-3 w-3" />{p.commune}</span>
          {splitList(p.languages).filter((l) => l !== "fr").slice(0, 2).map((l) => (
            <span key={l} className="chip">{languageLabel(l)}</span>
          ))}
        </div>
      </div>
      {skill && (
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold">{euros(skill.hourlyRate)}<span className="text-xs font-medium text-slate-500">/h</span></p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500"><CategoryIcon category={skill.category} className="h-3.5 w-3.5" />{p.stats.done} missions</p>
        </div>
      )}
    </Link>
  );
}
