import type { Metadata } from "next";
import { searchProviders } from "@/lib/queries";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { COMMUNE_NAMES, LANGUAGES } from "@/lib/guyane";
import { ProviderCard } from "@/components/ProviderCard";

export const metadata: Metadata = { title: "Prestataires" };

export default async function ProvidersPage({ searchParams }: { searchParams: Promise<{ categorie?: string; commune?: string; langue?: string; sap?: string }> }) {
  const sp = await searchParams;
  const category = getCategory(sp.categorie)?.id;
  const commune = sp.commune && COMMUNE_NAMES.includes(sp.commune) ? sp.commune : undefined;
  const providers = await searchProviders({ category, commune, language: sp.langue || undefined, sap: sp.sap === "1" });
  return (
    <div className="container-app py-8">
      <h1 className="heading text-3xl">Prestataires en Guyane</h1>
      <form className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto_auto]">
        <select name="categorie" defaultValue={category ?? ""} className="input" aria-label="Service">
          <option value="">Tous les services</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="commune" defaultValue={commune ?? ""} className="input" aria-label="Commune">
          <option value="">Toute la Guyane</option>
          {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select name="langue" defaultValue={sp.langue ?? ""} className="input" aria-label="Langue">
          <option value="">Toutes les langues</option>
          {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
        <label className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm">
          <input type="checkbox" name="sap" value="1" defaultChecked={sp.sap === "1"} className="accent-brand-600" />Crédit d&apos;impôt
        </label>
        <button className="btn-primary">Filtrer</button>
      </form>
      <p className="mt-4 text-sm text-slate-500">{providers.length} prestataire{providers.length > 1 ? "s" : ""}{commune ? ` intervenant à ${commune}` : ""}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {providers.map((p) => <ProviderCard key={p.id} p={p} category={category} />)}
      </div>
    </div>
  );
}
