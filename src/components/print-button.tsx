"use client";

import { Printer } from "lucide-react";
export function PrintButton({ label = "Imprimer / PDF" }: { label?: string }) {
  return (
    <button type="button" className="btn-primary" onClick={() => window.print()}>
      <Printer className="size-4" aria-hidden /> {label}
    </button>
  );
}
