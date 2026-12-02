import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { providerStats } from "@/lib/queries";
import { ProviderCard } from "@/components/ProviderCard";

export const metadata: Metadata = { title: "Mes favoris" };

export default async function FavoritesPage() {
  const user = await requireUser("/compte/favoris");
  const favs = await prisma.favorite.findMany({ where: { ownerId: user.id }, include: { provider: { include: { skills: true } } }, orderBy: { createdAt: "desc" } });
  const stats = await providerStats(favs.map((f) => f.providerId));
  return (
    <div className="container-app max-w-3xl py-8">
      <h1 className="heading text-3xl">Mes prestataires favoris</h1>
      <p className="mt-1 text-sm text-slate-600">Retrouvez les prestataires de confiance et envoyez-leur une demande directe.</p>
      <div className="mt-6 space-y-2">
        {favs.length === 0 && (
          <p className="card p-6 text-center text-sm text-slate-500">
            Aucun favori. <Link href="/prestataires" className="text-foret-700 underline">Parcourir les prestataires</Link>
          </p>
        )}
        {favs.map((f) => <ProviderCard key={f.providerId} p={{ ...f.provider, stats: stats.get(f.providerId)! }} />)}
      </div>
    </div>
  );
}
