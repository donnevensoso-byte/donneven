import { Star } from "lucide-react";

export function Stars({ value, count, size = "sm" }: { value: number; count?: number; size?: "sm" | "md" }) {
  if (count === 0) return <span className="text-xs font-semibold text-vert-texte">Nouveau</span>;
  return (
    <span className={`inline-flex items-center gap-1 ${size === "md" ? "text-base" : "text-sm"}`}>
      <Star className={size === "md" ? "h-5 w-5" : "h-4 w-4"} fill="#222325" stroke="#222325" aria-hidden />
      <span className="font-semibold">{value.toFixed(1).replace(".", ",")}</span>
      {count !== undefined && <span className="text-fumee">({count})</span>}
    </span>
  );
}

export function StarRow({ value }: { value: number }) {
  return (
    <span className="inline-flex" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className="h-4 w-4" fill={i <= value ? "#222325" : "none"} stroke={i <= value ? "#222325" : "#c5c6c9"} aria-hidden />
      ))}
    </span>
  );
}
