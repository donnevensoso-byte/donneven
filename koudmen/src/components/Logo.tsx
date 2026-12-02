import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Koudmen, accueil">
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#157f47" />
        <path d="M18 36c0-3 2-5 5-5h6l7-7c1.5-1.5 4-1.5 5.5 0s1.5 4 0 5.5L37 34h6c2.8 0 5 2.2 5 5v1c0 5-4 9-9 9H27c-5 0-9-4-9-9v-4z" fill="#ffc81f" />
        <circle cx="46" cy="18" r="5" fill="#e0592a" />
      </svg>
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-encre"}`}>
        Koudmen<span className="text-soleil-500">.</span>
      </span>
    </Link>
  );
}
