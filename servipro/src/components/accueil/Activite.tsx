import { Avatar } from "../Avatar";
import { CategoryIcon } from "../CategoryIcon";
import { Compteur } from "./Compteur";

export type Evenement = { id: string; prenom: string; nom: string; titre: string; categorie: string; commune: string; quand: string };
export type Chiffres = { prestataires: number; communes: number; note: number; missions: number };

/** Bande de confiance : chiffres réels de la plateforme et fil des dernières missions validées. */
export function Activite({ evenements, chiffres }: { evenements: Evenement[]; chiffres: Chiffres }) {
  const items = [
    { valeur: chiffres.prestataires, label: "prestataires vérifiés" },
    { valeur: chiffres.communes, label: "communes desservies" },
    { valeur: chiffres.note, label: "note moyenne sur 5", decimales: 1 },
    { valeur: chiffres.missions, label: "missions validées" },
  ];
  return (
    <section className="py-14" aria-label="Activité de la plateforme">
      <dl className="container-app grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.label}>
            <dd className="text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
              <Compteur valeur={it.valeur} decimales={it.decimales} />
            </dd>
            <dt className="mt-1 text-sm text-gris">{it.label}</dt>
          </div>
        ))}
      </dl>
      {evenements.length > 0 && (
        <div className="defile-zone relative mt-12 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="defile flex w-max gap-3 py-2">
            {[...evenements, ...evenements].map((e, i) => (
              <li key={`${e.id}-${i}`} aria-hidden={i >= evenements.length || undefined} className="flex shrink-0 items-center gap-3 rounded-full bg-papier py-1.5 pl-1.5 pr-5 shadow-[var(--shadow-pastille)]">
                <Avatar user={{ firstName: e.prenom, lastName: e.nom }} size={32} />
                <CategoryIcon category={e.categorie} className="h-4 w-4 text-gris" />
                <span className="whitespace-nowrap text-sm">
                  <span className="font-medium">{e.prenom}</span> a terminé « {e.titre} » à {e.commune}
                </span>
                <span className="whitespace-nowrap text-xs text-gris">{e.quand}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
