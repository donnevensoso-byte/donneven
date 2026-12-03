"use client";

import { useEffect, useRef } from "react";

/**
 * Fait apparaître les enfants directs en cascade quand le bloc arrive dans l'écran, une seule fois.
 * Réservé à la page vitrine : jamais sur les écrans de travail consultés tous les jours.
 *
 * On teste la position plutôt que d'utiliser IntersectionObserver seul : après un saut
 * (touche Fin, ancre, recherche dans la page), un bloc passé au-dessus de l'écran sans
 * jamais l'avoir croisé doit être révélé lui aussi, sinon il resterait invisible.
 */
export function Reveal({ as: Tag = "div", className, children }: { as?: "div" | "ul" | "ol"; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      // haut du bloc au-dessus de 90 % de la hauteur d'écran, y compris s'il est déjà passé
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
        el.dataset.visible = "";
        stop();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const stop = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    check();
    return stop;
  }, []);
  return (
    <Tag ref={ref as React.Ref<never>} data-reveal="" className={className}>
      {children}
    </Tag>
  );
}
