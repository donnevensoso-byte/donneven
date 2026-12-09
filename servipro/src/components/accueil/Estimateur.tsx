"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Users } from "lucide-react";
import { getCategory, type CategoryId } from "@/lib/categories";
import { estimate, formatDuration } from "@/lib/estimate";
import { COMMUNE_NAMES } from "@/lib/guyane";
import { euros, plural } from "@/lib/format";
import { CategoryIcon } from "../CategoryIcon";

const SERVICES: CategoryId[] = ["menage", "jardinage", "climatisation", "bricolage", "haute-pression", "garde-enfants", "cours", "informatique"];

/**
 * Remplace « Comment ça marche » : au lieu d'expliquer, on montre. Le visiteur choisit un service
 * et obtient en direct la durée, la fourchette de prix et le nombre de prestataires de sa commune.
 */
export function Estimateur({ disponibles, communeParDefaut }: { disponibles: Record<string, Record<string, number>>; communeParDefaut: string }) {
  const [service, setService] = useState<CategoryId>("jardinage");
  const categorie = getCategory(service)!;
  const question = categorie.questions.find((q) => q.type === "number") as Extract<(typeof categorie.questions)[number], { type: "number" }>;
  const [valeurs, setValeurs] = useState<Record<string, number>>({});
  const valeur = valeurs[service] ?? question.default;
  const [commune, setCommune] = useState(communeParDefaut);

  const est = useMemo(() => estimate(service, categorie.subcategories[0].id, { [question.id]: valeur }), [service, categorie, question.id, valeur]);
  const bas = Math.round((categorie.minHourly * est.minutes) / 60) * est.helpers;
  const haut = Math.round((categorie.suggestedHourly * 1.15 * est.minutes) / 60) * est.helpers;
  const nombre = disponibles[service]?.[commune] ?? 0;
  // fourchette dessinée sur une échelle qui laisse de l'air à droite
  const echelle = Math.max(haut * 1.35, 1);

  return (
    <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:p-10">
      <div className="min-w-0">
        <p className="text-sm font-medium text-violet">Estimation instantanée</p>
        <h2 className="heading mt-2 text-3xl sm:text-[40px] sm:leading-[1.05]">Combien ça coûte ? Réponse en dix secondes.</h2>
        <fieldset className="mt-7">
          <legend className="label">Service</legend>
          <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {SERVICES.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setService(id)}
                aria-pressed={id === service}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-sm transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] ${id === service ? "border-violet bg-violet text-white" : "border-filet bg-papier hover:border-pierre"}`}
              >
                <CategoryIcon category={id} className="h-4 w-4" />
                {getCategory(id)!.name}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_200px]">
          <label className="block">
            <span className="label flex justify-between">
              <span>{question.label}</span>
              <span className="tabular-nums text-encre">{String(valeur).replace(".", ",")}{question.unit ? ` ${question.unit}` : ""}</span>
            </span>
            <input
              type="range"
              min={question.min}
              max={Math.min(question.max, question.unit === "m²" ? 1500 : question.max)}
              step={question.step ?? 1}
              value={valeur}
              onChange={(e) => setValeurs({ ...valeurs, [service]: Number(e.target.value) })}
              className="mt-3 w-full accent-violet"
            />
          </label>
          <label className="block">
            <span className="label">Commune</span>
            <select value={commune} onChange={(e) => setCommune(e.target.value)} className="input">
              {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between rounded-[var(--radius-interieur)] bg-toile p-6 sm:p-8" aria-live="polite">
        <div>
          <p className="text-sm text-gris">Main-d&apos;œuvre estimée</p>
          <p className="mt-1 overflow-hidden text-4xl font-medium tracking-[-0.05em] sm:text-5xl">
            <span key={`${bas}-${haut}`} className="roule tabular-nums">{euros(bas)} – {euros(haut)}</span>
          </p>
          {/* fourchette de prix : se déplace et s'étire quand on change le service ou la quantité */}
          <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-papier">
            <div
              className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-violet transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(${(bas / echelle) * 100}%) scaleX(${(haut - bas) / echelle})` }}
            />
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:gap-4">
            <div className="rounded-[var(--radius-interieur)] bg-papier p-3 sm:p-4">
              <dt className="flex items-center gap-1.5 text-gris"><Clock className="h-4 w-4 shrink-0" /> Durée</dt>
              <dd className="mt-1 overflow-hidden text-lg font-medium tracking-[-0.03em] sm:text-xl"><span key={est.minutes} className="roule">{formatDuration(est.minutes)}</span>{est.helpers > 1 && <span className="text-sm text-gris"> · {est.helpers} pers.</span>}</dd>
            </div>
            <div className="rounded-[var(--radius-interieur)] bg-papier p-3 sm:p-4">
              <dt className="flex min-w-0 items-center gap-1.5 text-gris"><Users className="h-4 w-4 shrink-0" /> <span className="truncate">À {commune}</span></dt>
              <dd className="mt-1 overflow-hidden text-lg font-medium tracking-[-0.03em] sm:text-xl"><span key={`${service}-${commune}`} className="roule">{nombre ? plural(nombre, "prestataire") : "Sur demande"}</span></dd>
            </div>
          </dl>
          {categorie.sap && <p className="mt-4 text-sm text-gris">Éligible au crédit d&apos;impôt de 50 % avec un prestataire déclaré.</p>}
        </div>
        <Link href={`/demande/nouvelle?categorie=${service}&commune=${encodeURIComponent(commune)}`} className="btn-primary group mt-8 self-start px-6 py-3 text-base">
          Recevoir des offres
          <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
