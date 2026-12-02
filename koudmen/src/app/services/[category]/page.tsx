import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { getCategory } from "@/lib/categories";
import { searchProviders } from "@/lib/queries";
import { euros } from "@/lib/format";
import { CategoryBadge } from "@/components/CategoryIcon";
import { ProviderCard } from "@/components/ProviderCard";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = getCategory((await params).category);
  return { title: c ? `${c.name} en Guyane` : "Service" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const providers = await searchProviders({ category: c.id });
  return (
    <div className="container-app py-8">
      <div className="flex flex-wrap items-center gap-4">
        <CategoryBadge category={c.id} size={64} />
        <div className="flex-1">
          <h1 className="heading text-3xl">{c.name} en Guyane</h1>
          <p className="text-slate-600">{c.pitch}</p>
        </div>
        <Link href={`/demande/nouvelle?categorie=${c.id}`} className="btn-accent py-3">Publier ma demande</Link>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><p className="text-xs text-slate-500">Tarif conseillé</p><p className="font-display text-2xl font-bold">{euros(c.suggestedHourly)}/h</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">Tarif minimum garanti au prestataire</p><p className="font-display text-2xl font-bold">{euros(c.minHourly)}/h</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">Crédit d&apos;impôt</p><p className="font-display text-2xl font-bold">{c.sap ? "50 %" : "Non éligible"}</p></div>
      </div>
      {c.notice && <p className="mt-4 flex gap-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-900"><Info className="mt-0.5 h-4 w-4 shrink-0" />{c.notice}</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        {c.subcategories.map((s) => <span key={s.id} className="chip">{s.name}</span>)}
      </div>
      <h2 className="heading mt-8 text-xl">{providers.length} prestataire{providers.length > 1 ? "s" : ""} disponible{providers.length > 1 ? "s" : ""}</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {providers.map((p) => <ProviderCard key={p.id} p={p} category={c.id} />)}
      </div>
    </div>
  );
}
