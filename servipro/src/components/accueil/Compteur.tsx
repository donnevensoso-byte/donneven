"use client";

import { useEffect, useRef, useState } from "react";

/** Nombre qui compte jusqu'à sa valeur quand il arrive à l'écran (une fois). Instantané en mouvement réduit. */
export function Compteur({ valeur, decimales = 0, suffixe = "" }: { valeur: number; decimales?: number; suffixe?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [affiche, setAffiche] = useState(valeur);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAffiche(0);
    let raf = 0;
    const lance = () => {
      const debut = performance.now();
      const duree = 1100;
      const pas = (t: number) => {
        const p = Math.min(1, (t - debut) / duree);
        // courbe ease-out : rapide au début, se pose en douceur
        const e = 1 - Math.pow(1 - p, 4);
        setAffiche(valeur * e);
        if (p < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    };
    const obs = new IntersectionObserver((entrees) => {
      if (entrees.some((e) => e.isIntersecting)) {
        lance();
        obs.disconnect();
      }
    });
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [valeur]);
  const texte = affiche.toLocaleString("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
  return (
    <span ref={ref} className="tabular-nums">
      {texte}
      {suffixe}
    </span>
  );
}
