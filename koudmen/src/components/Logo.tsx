import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

/** Monogramme : une maison stylisée avec une coche, la promesse d'un travail validé. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="10" fill="#1d4ed8" />
      <path d="M20 9.5 9 18.2V30a1.5 1.5 0 0 0 1.5 1.5h19A1.5 1.5 0 0 0 31 30V18.2L20 9.5Z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="m15.2 22.6 3.4 3.4 6.4-6.6" fill="none" stroke="#7dd3fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${APP_NAME}, accueil`}>
      <LogoMark />
      <span className={`text-lg font-semibold tracking-tight ${light ? "text-white" : "text-encre"}`}>{APP_NAME}</span>
    </Link>
  );
}
