import { AirVent, BadgeCheck, Check, Lock, Star } from "lucide-react";
import { Avatar } from "../Avatar";

type Style = React.CSSProperties & Record<`--${string}`, string>;

/**
 * Cartes d'interface qui flottent autour du titre : ce qu'on trouve dans ServiPro
 * (prestataire, offre, paiement en séquestre, avis, service, validation).
 * Données d'illustration, masquées aux lecteurs d'écran.
 */
export function Constellation() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
      {/* À gauche */}
      <div className="astre absolute left-0 top-[11%] w-[200px]" style={{ "--delai": "250ms", "--depart-x": "-24px", "--duree-flotte": "7.5s", "--amplitude": "-12px" } as Style}>
        <CartePrestataire />
      </div>
      <div className="astre absolute left-[1%] top-[50%] w-[205px]" style={{ "--delai": "420ms", "--depart-x": "-24px", "--duree-flotte": "8.5s", "--amplitude": "-9px" } as Style}>
        <CarteAvis />
      </div>
      <div className="astre absolute left-[2%] top-[83%]" style={{ "--delai": "560ms", "--duree-flotte": "6.5s", "--amplitude": "-7px" } as Style}>
        <PastilleValidee />
      </div>
      {/* À droite */}
      <div className="astre absolute right-0 top-[9%] w-[210px]" style={{ "--delai": "320ms", "--depart-x": "24px", "--duree-flotte": "8s", "--amplitude": "-11px" } as Style}>
        <CarteOffre />
      </div>
      <div className="astre absolute right-[4%] top-[41%] w-[160px]" style={{ "--delai": "480ms", "--depart-x": "24px", "--duree-flotte": "9s", "--amplitude": "-13px" } as Style}>
        <TuileService />
      </div>
      <div className="astre absolute right-0 top-[70%] w-[210px]" style={{ "--delai": "620ms", "--depart-x": "24px", "--duree-flotte": "7s", "--amplitude": "-8px" } as Style}>
        <CartePaiement />
      </div>
    </div>
  );
}

/** Version compacte pour mobile et tablette : deux cartes qui se chevauchent sous la recherche. */
export function ConstellationCompacte() {
  return (
    <div aria-hidden className="pointer-events-none relative mx-auto mt-10 h-48 w-full max-w-sm xl:hidden">
      <div className="astre absolute left-0 top-0 w-[66%]" style={{ "--delai": "380ms", "--duree-flotte": "7s", "--amplitude": "-8px" } as Style}>
        <CarteOffre />
      </div>
      <div className="astre absolute right-0 top-[76px] w-[54%]" style={{ "--delai": "500ms", "--duree-flotte": "8s", "--amplitude": "-10px" } as Style}>
        <CartePaiement />
      </div>
    </div>
  );
}

function CartePrestataire() {
  return (
    <div className="rounded-[var(--radius-carte)] bg-papier p-2 shadow-[var(--shadow-flottante)]">
      <div className="flex aspect-[4/3] items-center justify-center rounded-[var(--radius-interieur)] bg-toile">
        <Avatar user={{ firstName: "Fabiola", lastName: "Da Silva" }} size={64} />
      </div>
      <div className="px-2 pb-1.5 pt-2.5">
        <p className="flex items-center gap-1 text-sm font-semibold tracking-[-0.02em]">Fabiola D. <BadgeCheck className="h-4 w-4 text-violet" /></p>
        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gris"><Star className="h-3 w-3" fill="#000" stroke="#000" /> 5,0 · Ménage · 18 €/h</p>
      </div>
    </div>
  );
}

function CarteOffre() {
  return (
    <div className="rounded-[var(--radius-carte)] bg-papier p-4 shadow-[var(--shadow-flottante)]">
      <p className="text-[11px] font-medium text-gris">Nouvelle offre · Débroussaillage</p>
      <p className="mt-1 text-2xl font-semibold tracking-[-0.05em]">103,50 €</p>
      <p className="text-[11px] text-gris">tout compris, déplacement inclus</p>
      <div className="mt-3 flex items-center gap-2">
        <span className="rounded-full bg-violet px-3 py-1.5 text-xs font-medium text-white shadow-[var(--shadow-violet)]">Accepter</span>
        <span className="rounded-full border border-filet px-3 py-1.5 text-xs">Discuter</span>
      </div>
    </div>
  );
}

function CartePaiement() {
  return (
    <div className="rounded-[var(--radius-carte)] bg-papier p-4 shadow-[var(--shadow-flottante)]">
      <p className="flex items-center gap-1.5 text-sm font-semibold tracking-[-0.02em]"><Lock className="h-4 w-4" /> Paiement en séquestre</p>
      <div className="mt-3 flex gap-1">
        {[1, 1, 1, 0].map((on, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${on ? "bg-violet" : "bg-toile"}`} />
        ))}
      </div>
      <p className="mt-2 text-[11px] text-gris">Versé au prestataire quand vous validez</p>
    </div>
  );
}

function CarteAvis() {
  return (
    <div className="rounded-[var(--radius-carte)] bg-papier p-4 shadow-[var(--shadow-flottante)]">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-3.5 w-3.5" fill="#000" stroke="#000" />)}
      </div>
      <p className="mt-2 text-sm leading-snug tracking-[-0.02em]">« Jalousies impeccables, ponctuelle et très soigneuse. »</p>
      <p className="mt-2 text-[11px] text-gris">Maëlys J. · Rémire-Montjoly</p>
    </div>
  );
}

function TuileService() {
  return (
    <div className="rounded-[var(--radius-carte)] bg-ardoise p-4 text-white shadow-[var(--shadow-flottante)]">
      <AirVent className="h-10 w-10 stroke-[1.3] text-violet-voile" />
      <p className="mt-6 text-sm font-semibold tracking-[-0.02em]">Climatisation</p>
      <p className="text-[11px] text-white/60">3 splits · 2 h 30</p>
    </div>
  );
}

function PastilleValidee() {
  return (
    <div className="flex items-center gap-2 rounded-full bg-papier py-1.5 pl-1.5 pr-4 shadow-[var(--shadow-flottante)]">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet text-white"><Check className="h-4 w-4" /></span>
      <span className="text-sm font-medium tracking-[-0.02em]">Mission validée</span>
      <span className="text-[11px] text-gris">il y a 2 min</span>
    </div>
  );
}
