"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Rail horizontal avec flèches rondes, comme les rails produits du guide. */
export function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const defile = (sens: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: sens * el.clientWidth * 0.8, behavior: reduit ? "auto" : "smooth" });
  };
  return (
    <div className="relative">
      <ul ref={ref} aria-label={label} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-6 pt-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0">
        {children}
      </ul>
      {[-1, 1].map((sens) => (
        <button
          key={sens}
          type="button"
          onClick={() => defile(sens as 1 | -1)}
          aria-label={sens < 0 ? "Précédents" : "Suivants"}
          className={`absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-papier shadow-[var(--shadow-flottante)] transition-transform duration-150 ease-out active:scale-90 md:flex ${sens < 0 ? "-left-5" : "-right-5"}`}
        >
          {sens < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>
      ))}
    </div>
  );
}
