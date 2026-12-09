"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, EyeOff, HandCoins, Lock, Scale, ShieldCheck, Star, Undo2 } from "lucide-react";

type Style = React.CSSProperties & Record<`--${string}`, string>;
const t = (ms: number) => ({ "--t": `${ms}ms` }) as Style;

const ENGAGEMENTS = [
  {
    id: "sequestre",
    onglet: "Paiement protégé",
    Icon: Lock,
    titre: "Le prestataire est payé quand vous validez.",
    probleme: "Ailleurs, l'argent part dès la réservation : en cas de souci, vous n'avez plus de levier.",
    texte: "Votre paiement reste en séquestre. Il est versé quand vous confirmez que le travail est fait, ou 72 h après si vous ne signalez rien.",
    Illustration: Sequestre,
  },
  {
    id: "remboursement",
    onglet: "Remboursement",
    Icon: Undo2,
    titre: "100 % remboursé, frais compris.",
    probleme: "Les frais de service perdus après une annulation ou une absence reviennent sans cesse dans les avis.",
    texte: "Prestataire absent, annulation de sa part ou de la vôtre plus de 24 h avant : tout vous revient, en argent. Et votre demande repart en ligne avec les autres offres.",
    Illustration: Remboursement,
  },
  {
    id: "confidentialite",
    onglet: "Numéro privé",
    Icon: EyeOff,
    titre: "Votre numéro ne circule pas.",
    probleme: "Un numéro et une adresse connus du prestataire, c'est un message gênant possible après un avis.",
    texte: "Les numéros et e-mails sont masqués dans la messagerie. L'adresse n'est transmise qu'après paiement, et votre numéro seulement si vous le décidez.",
    Illustration: Confidentialite,
  },
  {
    id: "avis",
    onglet: "Avis honnêtes",
    Icon: Star,
    titre: "Des avis sans représailles.",
    probleme: "Difficile de noter franchement quand l'autre voit votre note tout de suite.",
    texte: "Double aveugle : chacun note sans voir la note de l'autre. Les deux avis sont publiés ensemble, ou au bout de 14 jours.",
    Illustration: Avis,
  },
  {
    id: "litige",
    onglet: "Litige en 48 h",
    Icon: Scale,
    titre: "Un litige tranché en 48 heures.",
    probleme: "« Attendez la réponse du prestataire » n'est pas un service client.",
    texte: "Un signalement gèle le paiement. Notre équipe lit les deux versions, regarde les photos et décide sous 48 h : remboursement total, partiel ou versement.",
    Illustration: Litige,
  },
  {
    id: "prix",
    onglet: "Prix transparent",
    Icon: HandCoins,
    titre: "Le même détail du prix, des deux côtés.",
    probleme: "Des commissions prélevées des deux côtés sans le dire, et des tarifs tirés vers le bas.",
    texte: "8 % de frais client, 12 % de commission sur la seule main-d'œuvre, rien sur le déplacement ni les fournitures. Et un tarif plancher par service.",
    Illustration: Prix,
  },
];

const DUREE = 7000;

/** « Ce qui change avec ServiPro », présenté comme six engagements démontrés en direct. */
export function Engagements() {
  const [actif, setActif] = useState(0);
  const [pause, setPause] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // rotation automatique seulement quand le module est à l'écran
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const e = ENGAGEMENTS[actif];
  const enPause = pause || !visible;

  return (
    <div
      ref={ref}
      className={`card overflow-hidden p-2 sm:p-3 ${enPause ? "engagements-pause" : ""}`}
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => setPause(false)}
      onFocusCapture={() => setPause(true)}
      onBlurCapture={() => setPause(false)}
    >
      <div role="tablist" aria-label="Nos engagements" className="flex gap-1 overflow-x-auto rounded-[22px] bg-toile p-1 [scrollbar-width:none]">
        {ENGAGEMENTS.map((g, i) => (
          <button
            key={g.id}
            role="tab"
            type="button"
            aria-selected={i === actif}
            aria-controls={`engagement-${g.id}`}
            onClick={() => setActif(i)}
            className={`relative flex shrink-0 items-center gap-2 overflow-hidden rounded-full px-4 py-2.5 text-sm transition-colors duration-200 ${i === actif ? "bg-papier text-encre shadow-[var(--shadow-pastille)]" : "text-gris hover:text-encre"}`}
          >
            <g.Icon className="h-4 w-4" />
            {g.onglet}
            {i === actif && (
              <span
                key={actif}
                aria-hidden
                className="progression absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-violet"
                style={{ "--duree": `${DUREE}ms` } as Style}
                onAnimationEnd={() => setActif((actif + 1) % ENGAGEMENTS.length)}
              />
            )}
          </button>
        ))}
      </div>

      <div id={`engagement-${e.id}`} role="tabpanel" key={e.id} className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:p-8">
        <div className="flex min-w-0 flex-col justify-center">
          <p className="seq text-sm leading-relaxed text-gris" style={t(0)}><span className="mr-2 inline-block rounded-full bg-toile px-2.5 py-0.5 text-xs text-ardoise">Le problème</span>{e.probleme}</p>
          <h3 className="seq heading mt-4 text-2xl sm:text-3xl" style={t(60)}>{e.titre}</h3>
          <p className="seq mt-3 text-base leading-relaxed text-ardoise" style={t(120)}>{e.texte}</p>
          <Link href="/garanties" className="seq mt-6 inline-flex items-center gap-1 self-start text-sm font-medium text-violet" style={t(180)}>
            Toutes nos garanties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex min-h-[300px] min-w-0 items-center justify-center rounded-[var(--radius-interieur)] bg-toile p-5 sm:p-8">
          <e.Illustration />
        </div>
      </div>
    </div>
  );
}

/* ——— Illustrations : des fragments d'interface qui se jouent à chaque affichage ——— */

function Sequestre() {
  const etapes = ["Offre acceptée", "Paiement bloqué", "Mission faite", "Versé à Jordan"];
  return (
    <div className="w-full max-w-sm">
      <div className="seq rounded-[var(--radius-interieur)] bg-papier p-5 shadow-[var(--shadow-douce)]" style={t(0)}>
        <p className="flex items-center gap-1.5 text-sm font-medium"><Lock className="h-4 w-4" /> 103,50 € en séquestre</p>
        <ol className="mt-5 flex items-start">
          {etapes.map((et, i) => (
            <li key={et} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span className="absolute right-1/2 top-3 h-0.5 w-full bg-toile"><span className="remplit block h-full w-full bg-violet" style={t(250 + i * 650)} /></span>}
              <span className="allume relative flex h-6 w-6 items-center justify-center rounded-full bg-violet text-white" style={t(250 + i * 650 + 450)}>
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="mt-2 text-[11px] leading-tight text-gris">{et}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="seq mt-4 text-center text-sm" style={t(2900)}>Vous avez validé : <span className="font-medium">Jordan reçoit 91,08 €</span>.</p>
    </div>
  );
}

function Remboursement() {
  const lignes = [
    ["Grand ménage · 6 h 30", "117,00 €"],
    ["Frais de service", "9,60 €"],
    ["Déplacement", "3,00 €"],
  ];
  return (
    <div className="relative w-full max-w-xs">
      <div className="seq rounded-[var(--radius-interieur)] bg-papier p-5 shadow-[var(--shadow-douce)]" style={t(0)}>
        <p className="text-sm font-medium">Prestataire absent</p>
        <p className="text-xs text-gris">Signalement confirmé le 14 nov.</p>
        <dl className="mt-4 space-y-2 text-sm">
          {lignes.map(([a, b], i) => (
            <div key={a} className="seq flex justify-between" style={t(200 + i * 160)}>
              <dt className="text-gris">{a}</dt>
              <dd className="tabular-nums">{b}</dd>
            </div>
          ))}
          <div className="seq flex justify-between border-t border-filet pt-2 font-medium" style={t(720)}>
            <dt>Total remboursé</dt>
            <dd className="tabular-nums">129,60 €</dd>
          </div>
        </dl>
      </div>
      <span className="tampon absolute -right-3 -top-4 rounded-full border-2 border-violet bg-papier px-4 py-1.5 text-sm font-medium text-violet" style={t(1150)}>
        Remboursé 100 %
      </span>
    </div>
  );
}

function Confidentialite() {
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="seq flex justify-start" style={t(0)}>
        <div className="max-w-[85%] rounded-[20px] rounded-bl-md bg-papier px-4 py-2.5 text-sm shadow-[var(--shadow-pastille)]">
          Je passe jeudi à 14 h, c&apos;est bon pour vous ?
        </div>
      </div>
      <div className="seq flex justify-end" style={t(350)}>
        <div className="max-w-[85%] rounded-[20px] rounded-br-md bg-encre px-4 py-2.5 text-sm text-white">
          Parfait. Appelez-moi au{" "}
          <span className="relative inline-grid align-bottom">
            <span className="efface col-start-1 row-start-1 whitespace-nowrap" style={t(1500)}>0694 12 34 56</span>
            <span className="seq col-start-1 row-start-1 whitespace-nowrap rounded-full bg-white/15 px-2" style={t(1650)}>coordonnée masquée</span>
          </span>
        </div>
      </div>
      <p className="seq flex items-center justify-center gap-1.5 pt-2 text-xs text-gris" style={t(1900)}>
        <ShieldCheck className="h-4 w-4 text-violet" /> Masquée automatiquement, avant même l&apos;envoi
      </p>
    </div>
  );
}

function Avis() {
  const cartes = [
    { qui: "Votre avis", note: 5, texte: "Ponctuel et soigneux." },
    { qui: "Avis du prestataire", note: 5, texte: "Accueil parfait, merci !" },
  ];
  return (
    <div className="w-full max-w-sm">
      <div className="grid grid-cols-2 gap-3 [perspective:900px]">
        {cartes.map((c, i) => (
          <div key={c.qui} className="seq" style={t(i * 120)}>
            <div className="retourne relative h-40" style={t(1300)}>
              <div className="face absolute inset-0 flex flex-col items-center justify-center rounded-[var(--radius-interieur)] bg-papier p-3 text-center shadow-[var(--shadow-douce)]">
                <Lock className="h-5 w-5 text-gris" />
                <p className="mt-2 text-xs text-gris">{c.qui}</p>
                <p className="mt-1 text-[11px] text-gris">caché jusqu&apos;à ce que vous ayez tous les deux noté</p>
              </div>
              <div className="dos absolute inset-0 flex flex-col justify-center rounded-[var(--radius-interieur)] bg-papier p-4 shadow-[var(--shadow-douce)]">
                <p className="text-xs text-gris">{c.qui}</p>
                <div className="mt-1.5 flex gap-0.5">{Array.from({ length: c.note }, (_, k) => <Star key={k} className="h-3.5 w-3.5" fill="#000" stroke="#000" />)}</div>
                <p className="mt-2 text-sm leading-snug">{c.texte}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="seq mt-4 text-center text-sm" style={t(2050)}>Publiés <span className="font-medium">en même temps</span>.</p>
    </div>
  );
}

function Litige() {
  const r = 52;
  const longueur = 2 * Math.PI * r;
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="seq relative h-36 w-36 shrink-0" style={t(0)}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#ffffff" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#5433eb"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={longueur}
            strokeDashoffset={longueur * 0.3}
            className="anneau"
            style={{ ...t(200), "--longueur": `${longueur}` } as Style}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-medium tracking-[-0.05em]">48 h</span>
          <span className="text-[11px] text-gris">maximum</span>
        </div>
      </div>
      <ol className="space-y-2.5 text-sm">
        {["Vous signalez le problème", "Le paiement est gelé", "Le prestataire répond", "Notre équipe décide"].map((x, i) => (
          <li key={x} className="seq flex items-center gap-2.5" style={t(400 + i * 280)}>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-papier text-xs shadow-[var(--shadow-pastille)]">{i + 1}</span>
            {x}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Prix() {
  const parts = [
    { label: "Versé au prestataire", valeur: "88,00 €", part: 88, ton: "bg-violet" },
    { label: "Commission 12 %", valeur: "12,00 €", part: 12, ton: "bg-ardoise" },
    { label: "Frais client 8 %", valeur: "8,00 €", part: 8, ton: "bg-violet-voile" },
  ];
  return (
    <div className="w-full max-w-sm">
      <div className="seq rounded-[var(--radius-interieur)] bg-papier p-5 shadow-[var(--shadow-douce)]" style={t(0)}>
        <p className="text-sm font-medium">Débroussaillage · le client paie 108 €</p>
        <div className="mt-4 flex h-3 gap-1 overflow-hidden rounded-full">
          {parts.map((p, i) => (
            <span key={p.label} className={`remplit block h-full rounded-full ${p.ton}`} style={{ ...t(250 + i * 250), flexGrow: p.part }} />
          ))}
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          {parts.map((p, i) => (
            <div key={p.label} className="seq flex items-center justify-between" style={t(450 + i * 200)}>
              <dt className="flex items-center gap-2 text-gris"><span className={`h-2.5 w-2.5 rounded-full ${p.ton}`} />{p.label}</dt>
              <dd className="tabular-nums">{p.valeur}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="seq mt-4 text-center text-sm" style={t(1200)}>Affiché <span className="font-medium">à l&apos;identique</span> au client et au prestataire.</p>
    </div>
  );
}
