"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fait apparaître au défilement tout élément marqué `data-reveal`.
 * Sans JavaScript (ou avec « réduire les animations »), le contenu reste simplement visible :
 * le masquage initial n'est appliqué que sous `html.js` (voir globals.css).
 *
 * Monté une seule fois dans le layout : il surveille aussi les éléments ajoutés plus tard
 * (navigation entre pages sans rechargement, retour arrière), sinon ils resteraient invisibles.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = (el: HTMLElement) => {
      el.dataset.reveal = "in";
    };

    if (!("IntersectionObserver" in window) || reduced) {
      const showAll = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal='in'])").forEach(show);
      showAll();
      const mo = new MutationObserver(showAll);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            show(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const watched = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal='in'])").forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    // Filet de sécurité : rien ne doit rester caché si un élément n'a jamais croisé l'écran
    // (page restaurée depuis le cache, onglet en arrière-plan…).
    const onShow = () => scan();
    window.addEventListener("pageshow", onShow);

    return () => {
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  return null;
}

/** Compteur qui défile de 0 à `value` quand il entre à l'écran. */
export function CountUp({ value, duration = 1200 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setShown(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / duration);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      setShown(value);
    };
  }, [value, duration]);
  return (
    <span ref={ref} aria-label={String(value)}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
