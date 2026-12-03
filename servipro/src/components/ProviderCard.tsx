import Link from "next/link";
import { MapPin } from "lucide-react";
import { Avatar } from "./Avatar";
import { Stars } from "./Stars";
import { ReliabilityChip, VerifiedBadge } from "./Badges";
import { CategoryIcon } from "./CategoryIcon";
import { euros, plural, splitList } from "@/lib/format";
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
    <Link href={`/prestataires/${p.id}`} className="card flex gap-3 p-4 transition-colors duration-150 hover:border-carbon sm:gap-4">
      <span className="sm:hidden"><Avatar user={p} size={44} /></span>
      <span className="hidden sm:block"><Avatar user={p} size={56} /></span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className="font-semibold">{p.firstName} {p.lastName[0]}.</h3>
            <Stars value={p.stats.rating} count={p.stats.reviews} />
          </div>
          {skill && (
            <p className="shrink-0 whitespace-nowrap text-base font-bold tabular-nums sm:hidden">{euros(skill.hourlyRate)}<span className="text-xs font-medium text-fumee">/h</span></p>
          )}
        </div>
        <p className="line-clamp-2 text-sm text-graphite sm:line-clamp-1">{p.headline}</p>
        <div className="mt-2 flex flex-wrap gap-1.5 [&>*]:whitespace-nowrap">
          <VerifiedBadge user={p} />
          <ReliabilityChip value={p.stats.reliability} />
          {p.sapDeclared && getCategory(skill?.category)?.sap && <span className="chip border border-vert bg-papier text-vert-texte">−50 % crédit d&apos;impôt</span>}
          <span className="chip"><MapPin className="h-3 w-3" />{p.commune}</span>
          {splitList(p.languages).filter((l) => l !== "fr").slice(0, 2).map((l) => (
            <span key={l} className="chip">{languageLabel(l)}</span>
          ))}
        </div>
      </div>
      {skill && (
        <div className="hidden shrink-0 text-right sm:block">
          <p className="whitespace-nowrap text-lg font-bold tabular-nums">{euros(skill.hourlyRate)}<span className="text-xs font-medium text-fumee">/h</span></p>
          <p className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-xs text-fumee"><CategoryIcon category={skill.category} className="h-3.5 w-3.5" />{plural(p.stats.done, "mission")}</p>
        </div>
      )}
    </Link>
  );
}
