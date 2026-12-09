import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

/** Monogramme ServiPro : une maison et une coche verte, la promesse d'un travail validé. */
export function LogoMark({ className = "h-9 w-9", light = false }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill={light ? "#ffffff" : "#5433eb"} />
      <path d="M20 9.5 9 18.2V30a1.5 1.5 0 0 0 1.5 1.5h19A1.5 1.5 0 0 0 31 30V18.2L20 9.5Z" fill="none" stroke={light ? "#5433eb" : "#ffffff"} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="m15.2 22.6 3.4 3.4 6.4-6.6" fill="none" stroke={light ? "#5433eb" : "#ffffff"} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${APP_NAME}, accueil`}>
      <LogoMark light={light} />
      <span className={`text-xl font-semibold tracking-[-0.05em] ${light ? "text-white" : "text-encre"}`}>{APP_NAME}</span>
    </Link>
  );
}
