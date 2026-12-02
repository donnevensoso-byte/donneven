import "server-only";
import { prisma } from "./db";
import { reliability } from "./rules";
import { splitList } from "./format";
import { canServe } from "./guyane";

export type ProviderStats = { rating: number; reviews: number; done: number; reliability: number | null };

/** Note moyenne (avis publiés uniquement), missions réalisées et fiabilité, pour plusieurs prestataires. */
export async function providerStats(ids: string[]): Promise<Map<string, ProviderStats>> {
  const out = new Map<string, ProviderStats>();
  if (ids.length === 0) return out;
  const now = new Date();
  const [ratings, done, cancelled, noShows] = await Promise.all([
    prisma.review.groupBy({
      by: ["targetId"],
      where: { targetId: { in: ids }, publishedAt: { lte: now }, booking: { providerId: { in: ids } } },
      _avg: { rating: true },
      _count: true,
    }),
    prisma.booking.groupBy({ by: ["providerId"], where: { providerId: { in: ids }, status: "COMPLETED" }, _count: true }),
    prisma.booking.groupBy({ by: ["providerId"], where: { providerId: { in: ids }, status: "CANCELLED", cancelledBy: "PROVIDER", paidAt: { not: null } }, _count: true }),
    prisma.booking.groupBy({ by: ["providerId"], where: { providerId: { in: ids }, noShow: true }, _count: true }),
  ]);
  for (const id of ids) {
    const r = ratings.find((x) => x.targetId === id);
    const d = done.find((x) => x.providerId === id)?._count ?? 0;
    const c = cancelled.find((x) => x.providerId === id)?._count ?? 0;
    const n = noShows.find((x) => x.providerId === id)?._count ?? 0;
    out.set(id, { rating: r?._avg.rating ?? 0, reviews: r?._count ?? 0, done: d, reliability: reliability(d, c, n) });
  }
  return out;
}

export async function unreadCounts(userId: string) {
  const [notifications, messages] = await Promise.all([
    prisma.notification.count({ where: { userId, readAt: null } }),
    prisma.message.count({
      where: {
        readAt: null,
        senderId: { not: userId },
        offer: { OR: [{ providerId: userId }, { job: { clientId: userId } }] },
      },
    }),
  ]);
  return { notifications, messages };
}

export type ProviderFilters = { category?: string; commune?: string; language?: string; sap?: boolean };

export async function searchProviders(filters: ProviderFilters) {
  const providers = await prisma.user.findMany({
    where: {
      isProvider: true,
      suspended: false,
      ...(filters.category ? { skills: { some: { category: filters.category } } } : {}),
      ...(filters.language ? { languages: { contains: filters.language } } : {}),
      ...(filters.sap ? { sapDeclared: true } : {}),
    },
    include: { skills: true },
    orderBy: { createdAt: "asc" },
  });
  const served = filters.commune
    ? providers.filter((p) => canServe({ commune: p.commune, serviceCommunes: splitList(p.serviceCommunes), radiusKm: p.radiusKm }, filters.commune!))
    : providers;
  const stats = await providerStats(served.map((p) => p.id));
  return served
    .map((p) => ({ ...p, stats: stats.get(p.id)! }))
    .sort((a, b) => b.stats.rating * Math.log2(2 + b.stats.reviews) - a.stats.rating * Math.log2(2 + a.stats.reviews));
}

export function verificationLevel(u: { idStatus: string; addressStatus: string; bankStatus: string }): number {
  return [u.idStatus, u.addressStatus, u.bankStatus].filter((s) => s === "VERIFIED").length;
}
