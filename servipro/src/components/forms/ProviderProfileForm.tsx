"use client";

import { useActionState, useState } from "react";
import { ChevronRight } from "lucide-react";
import { updateProviderProfile } from "@/app/actions/profile";
import { CATEGORIES } from "@/lib/categories";
import { COMMUNES } from "@/lib/guyane";
import { euros } from "@/lib/format";
import { CategoryBadge } from "../CategoryIcon";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";
import { LanguagePicker } from "./ProfileForms";
import { APP_NAME } from "@/lib/constants";

const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

type P = {
  headline: string | null;
  bio: string | null;
  radiusKm: number;
  siret: string | null;
  sapDeclared: boolean;
  languages: string;
  availableDays: string;
  serviceCommunes: string;
  commune: string;
  skills: { category: string; hourlyRate: number; experience: number; description: string | null }[];
};

export function ProviderProfileForm({ p }: { p: P }) {
  const [state, action] = useActionState(updateProviderProfile, null);
  const [enabled, setEnabled] = useState<Record<string, boolean>>(Object.fromEntries(p.skills.map((s) => [s.category, true])));
  const [sap, setSap] = useState(p.sapDeclared);
  const days = p.availableDays.split(",");
  const extra = p.serviceCommunes.split(",");

  return (
    <form action={action} className="space-y-8">
      <section className="space-y-4">
        <h2 className="heading text-xl">Votre profil</h2>
        <label className="block"><span className="label">Accroche</span><input name="headline" defaultValue={p.headline ?? ""} className="input" placeholder="Ex. Jardinier et bricoleur sur l'île de Cayenne" required /></label>
        <label className="block"><span className="label">Présentation</span><textarea name="bio" defaultValue={p.bio ?? ""} className="input min-h-28" placeholder="Votre expérience, votre matériel, ce qui vous distingue…" required /></label>
        <LanguagePicker value={p.languages} />
      </section>

      <section className="space-y-3">
        <h2 className="heading text-xl">Services et tarifs</h2>
        <p className="text-sm text-gris">Un tarif plancher protège la valeur de votre travail. Commission {APP_NAME} : 12 % de la main-d&apos;œuvre, rien sur vos déplacements ni vos fournitures.</p>
        <div className="space-y-2">
          {CATEGORIES.map((c) => {
            const s = p.skills.find((x) => x.category === c.id);
            const on = Boolean(enabled[c.id]);
            return (
              <div key={c.id} className={`card border-2 p-3 transition-colors duration-150 ${on ? "border-violet" : "border-transparent"}`}>
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="checkbox" name={`skill_${c.id}`} checked={on} onChange={(e) => setEnabled({ ...enabled, [c.id]: e.target.checked })} className="h-4 w-4 accent-violet" />
                  <CategoryBadge category={c.id} size={32} />
                  <span className="flex-1 font-semibold">{c.name}</span>
                  <span className="text-xs text-gris">min. {euros(c.minHourly)}/h · conseillé {euros(c.suggestedHourly)}/h</span>
                </label>
                {on && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[120px_120px_1fr]">
                    <label><span className="label">Tarif (€/h)</span><input name={`rate_${c.id}`} inputMode="decimal" defaultValue={(s?.hourlyRate ?? c.suggestedHourly) / 100} className="input" /></label>
                    <label><span className="label">Expérience (ans)</span><input name={`exp_${c.id}`} type="number" min={0} max={60} defaultValue={s?.experience ?? 0} className="input" /></label>
                    <label><span className="label">Précisions</span><input name={`desc_${c.id}`} defaultValue={s?.description ?? ""} className="input" placeholder="Matériel, spécialités…" /></label>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="heading text-xl">Zone et disponibilités</h2>
        <label className="block max-w-xs">
          <span className="label">Rayon autour de {p.commune} (km de route)</span>
          <input name="radiusKm" type="number" min={0} max={300} defaultValue={p.radiusKm} className="input" />
        </label>
        <details className="card depliant p-3">
          <summary className="flex cursor-pointer items-center gap-1 text-sm font-semibold"><ChevronRight className="chevron h-4 w-4 shrink-0" aria-hidden />Communes desservies en plus (fleuve, intérieur, Est…)</summary>
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {COMMUNES.filter((c) => c.name !== p.commune).map((c) => (
              <label key={c.name} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="serviceCommunes" value={c.name} defaultChecked={extra.includes(c.name)} className="accent-violet" />
                {c.name}{c.roadAccess === false ? " (fleuve)" : ""}
              </label>
            ))}
          </div>
        </details>
        <fieldset>
          <legend className="label">Jours de disponibilité</legend>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d, i) => (
              <label key={d} className="cursor-pointer rounded-full border border-pierre bg-white px-3 py-1.5 text-sm has-[:checked]:border-violet has-[:checked]:bg-encre has-[:checked]:text-white">
                <input type="checkbox" name="days" value={i} defaultChecked={days.includes(String(i))} className="sr-only" />
                {d}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="space-y-3">
        <h2 className="heading text-xl">Statut</h2>
        <label className="block max-w-xs"><span className="label">SIRET (auto-entrepreneur ou société)</span><input name="siret" defaultValue={p.siret ?? ""} className="input font-mono" inputMode="numeric" /></label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="sapDeclared" checked={sap} onChange={(e) => setSap(e.target.checked)} className="mt-1 accent-violet" />
          <span>Je suis déclaré organisme de <strong>services à la personne</strong> (déclaration SAP sur le portail NOVA). Mes clients bénéficient du crédit d&apos;impôt de 50 % : un argument fort pour gagner des missions.</span>
        </label>
      </section>

      <FormMessage state={state} />
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] bg-papier/95 py-3 md:bottom-0">
        <SubmitButton className="btn-primary w-full py-3" pendingLabel="Enregistrement…">Enregistrer mon profil prestataire</SubmitButton>
      </div>
    </form>
  );
}
