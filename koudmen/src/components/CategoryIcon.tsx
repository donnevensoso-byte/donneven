import { AirVent, Baby, Droplets, GraduationCap, Hammer, HandHeart, Laptop, PawPrint, SprayCan, TreePalm, Truck, Wrench, type LucideIcon } from "lucide-react";
import { getCategory } from "@/lib/categories";

const ICONS: Record<string, LucideIcon> = { AirVent, Baby, Droplets, GraduationCap, Hammer, HandHeart, Laptop, PawPrint, SprayCan, TreePalm, Truck };

export function CategoryIcon({ category, className = "h-5 w-5" }: { category: string; className?: string }) {
  const Icon = ICONS[getCategory(category)?.icon ?? ""] ?? Wrench;
  return <Icon className={className} aria-hidden />;
}

export function CategoryBadge({ category, size = 44 }: { category: string; size?: number }) {
  const c = getCategory(category);
  return (
    <span style={{ width: size, height: size }} className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${c?.tone ?? "bg-slate-100"}`}>
      <CategoryIcon category={category} className="h-1/2 w-1/2" />
    </span>
  );
}
