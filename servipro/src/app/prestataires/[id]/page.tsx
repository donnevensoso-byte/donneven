import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, Heart, Languages, MapPin } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { providerStats } from "@/lib/queries";
import { getCategory } from "@/lib/categories";
import { languageLabel } from "@/lib/guyane";
import { formatShort } from "@/lib/dates";
import { euros, plural, splitList } from "@/lib/format";
import { toggleFavorite } from "@/app/actions/profile";
import { Avatar } from "@/components/Avatar";
import { Stars, StarRow } from "@/components/Stars";
import { ReliabilityChip, VerificationList } from "@/components/Badges";
import { CategoryBadge } from "@/components/CategoryIcon";

export const metadata: Metadata = { title: "Prestataire" };
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export default async function ProviderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [viewer, p] = await Promise.all([
    getCurrentUser(),
    prisma.user.findFirst({
      where: { id, isProvider: true },
      include: {
        skills: true,
        reviewsReceived: {
          where: { publishedAt: { lte: new Date() }, booking: { providerId: id } },
          include: { author: true, booking: { include: { job: true } } },
          orderBy: { publishedAt: "desc" },
          take: 30,
        },
      },
    }),
  ]);
  if (!p || p.suspended) notFound();
  const s = (await providerStats([p.id])).get(p.id)!;
  const fav = viewer ? await prisma.favorite.findUnique({ where: { ownerId_providerId: { ownerId: viewer.id, providerId: p.id } } }) : null;
  const sub = (k: "punctuality" | "quality") => {
    const vals = p.reviewsReceived.map((r) => r[k]).filter((v): v is number => v != null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  const extra = splitList(p.serviceCommunes);

  return (
    <div className="container-app grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar user={p} size={88} />
          <div className="min-w-0 flex-1">
            <h1 className="heading text-3xl">{p.firstName} {p.lastName[0]}.</h1>
            <p className="text-slate-600">{p.headline}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Stars value={s.rating} count={s.reviews} size="md" />
              <ReliabilityChip value={s.reliability} />
              <span className="chip">{plural(s.done, "mission")}</span>
            </div>
          </div>
          {viewer && viewer.id !== p.id && (
            <form action={toggleFavorite.bind(null, p.id)}>
              <button className="btn-outline" aria-pressed={Boolean(fav)}>
                <Heart className="h-4 w-4" fill={fav ? "#e0592a" : "none"} stroke={fav ? "#e0592a" : "currentColor"} />
                {fav ? "Favori" : "Ajouter aux favoris"}
              </button>
            </form>
          )}
        </div>

        <section>
          <h2 className="heading text-xl">Présentation</h2>
          <p className="mt-2 whitespace-pre-line text-slate-700">{p.bio}</p>
        </section>

        <section>
          <h2 className="heading text-xl">Services et tarifs</h2>
          <div className="mt-3 space-y-2">
            {p.skills.map((sk) => {
              const c = getCategory(sk.category);
              return (
                <div key={sk.id} className="card flex items-center gap-3 p-3">
                  <CategoryBadge category={sk.category} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{c?.name}</p>
                    <p className="text-sm text-slate-500">{sk.description}{sk.experience ? ` · ${sk.experience} ans d'expérience` : ""}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{euros(sk.hourlyRate)}/h</p>
                    {p.sapDeclared && c?.sap && <p className="text-xs text-emerald-700">soit {euros(sk.hourlyRate / 2)}/h après crédit d&apos;impôt</p>}
                  </div>
                  <Link href={`/demande/nouvelle?categorie=${sk.category}&prestataire=${p.id}`} className="btn-primary hidden sm:inline-flex">Demander</Link>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between">
            <h2 className="heading text-xl">Avis certifiés ({s.reviews})</h2>
            <div className="flex gap-4 text-sm text-slate-600">
              {sub("punctuality") && <span>Ponctualité {sub("punctuality")!.toFixed(1).replace(".", ",")}</span>}
              {sub("quality") && <span>Qualité {sub("quality")!.toFixed(1).replace(".", ",")}</span>}
            </div>
          </div>
          <p className="mt-1 text-xs text-slate-500">Seuls les clients ayant payé une mission peuvent laisser un avis. Avis en double aveugle.</p>
          <ul className="mt-3 space-y-3">
            {p.reviewsReceived.length === 0 && <li className="card p-6 text-center text-sm text-slate-500">Pas encore d&apos;avis publié.</li>}
            {p.reviewsReceived.map((r) => (
              <li key={r.id} className="card p-4">
                <div className="flex items-center gap-3">
                  <Avatar user={r.author} size={36} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{r.author.firstName} {r.author.lastName[0]}.</p>
                    <p className="text-xs text-slate-500">{r.booking.job.title} · {formatShort(r.publishedAt)}</p>
                  </div>
                  <StarRow value={r.rating} />
                </div>
                <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="space-y-4">
        <div className="card space-y-3 p-5">
          <Link href={`/demande/nouvelle?categorie=${p.skills[0]?.category ?? ""}&prestataire=${p.id}`} className="btn-accent w-full py-3">Envoyer une demande directe</Link>
          <p className="text-center text-xs text-slate-500">Gratuit · paiement seulement à la réservation</p>
        </div>
        <div className="card space-y-3 p-5 text-sm">
          <p className="flex gap-2"><MapPin className="h-4 w-4 text-brand-600" />{p.commune}{p.radiusKm ? ` et ${p.radiusKm} km autour` : ""}{extra.length ? `, ${extra.join(", ")}` : ""}</p>
          <p className="flex gap-2"><Languages className="h-4 w-4 text-brand-600" />{splitList(p.languages).map(languageLabel).join(", ")}</p>
          <p className="flex gap-2"><CalendarCheck className="h-4 w-4 text-brand-600" />Disponible le {splitList(p.availableDays).map((d) => DAYS[Number(d)]).join(", ")}</p>
          <p className="text-xs text-slate-500">Membre depuis {formatShort(p.createdAt)}</p>
        </div>
        <div className="card p-5">
          <h2 className="mb-2 font-semibold">Vérifications</h2>
          <VerificationList user={p} />
        </div>
      </aside>
    </div>
  );
}
