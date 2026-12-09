import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { CategoryBadge } from "./CategoryIcon";
import { StatusBadge } from "./StatusBadge";
import { formatDay, timeAgo } from "@/lib/dates";
import { formatDuration } from "@/lib/estimate";
import { getCategory, subcategoryName } from "@/lib/categories";
import { euros } from "@/lib/format";

type J = {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  commune: string;
  date: string;
  estimatedMinutes: number;
  status: string;
  createdAt: Date;
  _count?: { offers: number };
};

export function JobCard({ job, distance, showStatus }: { job: J; distance?: number | null; showStatus?: boolean }) {
  const cat = getCategory(job.category);
  const indicative = cat ? Math.round((cat.suggestedHourly * job.estimatedMinutes) / 60) : 0;
  return (
    <Link href={`/demandes/${job.id}`} className="card flex gap-4 p-4 transition-[box-shadow,transform] duration-200 ease-out hover:shadow-[var(--shadow-flottante)] pointer-fine:hover:-translate-y-0.5">
      <CategoryBadge category={job.category} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-snug">{job.title}</h3>
          {showStatus && <StatusBadge status={job.status} kind="job" />}
        </div>
        <p className="text-xs text-gris">{subcategoryName(job.category, job.subcategory) ?? cat?.name} · publiée {timeAgo(job.createdAt)}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gris">
          <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{job.commune}{distance != null && distance > 0 ? ` · ${distance} km` : ""}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays className="h-4 w-4" />{formatDay(job.date)}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" />{formatDuration(job.estimatedMinutes)}</span>
        </div>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-xs text-gris">Budget indicatif</p>
        <p className="font-semibold">{euros(indicative)}</p>
        {job._count && <p className="mt-1 text-xs text-gris">{job._count.offers} offre{job._count.offers > 1 ? "s" : ""}</p>}
      </div>
    </Link>
  );
}
