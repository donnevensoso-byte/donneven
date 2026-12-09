import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronRight, Star } from "lucide-react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { BASSINS, COMMUNE_NAMES, canServe } from "@/lib/guyane";
import { euros, splitList } from "@/lib/format";
import { searchProviders } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { timeAgo } from "@/lib/dates";
import { SERENITY_MONTHLY_PRICE } from "@/lib/pricing";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Avatar } from "@/components/Avatar";
import { Reveal } from "@/components/Reveal";
import { Constellation, ConstellationCompacte } from "@/components/accueil/Constellation";
import { Activite, type Evenement } from "@/components/accueil/Activite";
import { Estimateur } from "@/components/accueil/Estimateur";
import { Engagements } from "@/components/accueil/Engagements";
import { Rail } from "@/components/accueil/Rail";

type Style = React.CSSProperties & Record<`--${string}`, string>;
const delai = (ms: number) => ({ "--delai": `${ms}ms` }) as Style;

const RACCOURCIS = ["menage", "jardinage", "climatisation", "bricolage", "garde-enfants", "informatique"];
const VEDETTES = ["jardinage", "climatisation", "bricolage", "haute-pression"];

export default async function Home() {
  const [user, providers, recentes, missions] = await Promise.all([
    getCurrentUser(),
    searchProviders({}),
    prisma.booking.findMany({ where: { status: "COMPLETED" }, orderBy: { completedAt: "desc" }, take: 12, include: { provider: true, job: true } }),
    prisma.booking.count({ where: { status: "COMPLETED" } }),
  ]);

  const zone = (p: (typeof providers)[number]) => ({ commune: p.commune, serviceCommunes: splitList(p.serviceCommunes), radiusKm: p.radiusKm });
  // nombre de prestataires disponibles par service et par commune, pour l'estimateur
  const disponibles: Record<string, Record<string, number>> = {};
  for (const c of CATEGORIES) {
    disponibles[c.id] = {};
    for (const commune of COMMUNE_NAMES) {
      disponibles[c.id][commune] = providers.filter((p) => p.skills.some((s) => s.category === c.id) && canServe(zone(p), commune)).length;
    }
  }
  const avis = providers.reduce((t, p) => t + p.stats.reviews, 0);
  const chiffres = {
    prestataires: providers.filter((p) => p.idStatus === "VERIFIED").length,
    communes: COMMUNE_NAMES.filter((c) => providers.some((p) => canServe(zone(p), c))).length,
    note: avis ? Math.round((providers.reduce((t, p) => t + p.stats.rating * p.stats.reviews, 0) / avis) * 10) / 10 : 0,
    missions,
  };
  const evenements: Evenement[] = recentes.map((b) => ({
    id: b.id,
    prenom: b.provider.firstName,
    nom: b.provider.lastName,
    titre: b.job.title,
    categorie: b.job.category,
    commune: b.job.commune,
    quand: timeAgo(b.completedAt ?? b.createdAt),
  }));
  const vedettes = providers.filter((p) => p.stats.reviews > 0).slice(0, 10);
  const menage = getCategory("menage")!;

  return (
    <>
      {/* ——— Héros : le titre au centre, l'interface flotte autour ——— */}
      <section className="relative overflow-hidden">
        <div className="container-app relative xl:min-h-[780px]">
          <Constellation />
          <div className="relative mx-auto max-w-[720px] pb-16 pt-14 text-center sm:pt-20 xl:pb-28 xl:pt-28">
            <p className="entree inline-flex items-center gap-2 rounded-full bg-papier py-1.5 pl-2 pr-4 text-sm shadow-[var(--shadow-pastille)]" style={delai(0)}>
              <span className="h-2 w-2 rounded-full bg-violet" /> Services à domicile, partout en Guyane
            </p>
            <h1 className="display mt-6 text-[42px] sm:text-6xl lg:text-[68px]">
              <span className="ligne"><span style={delai(80)}>Votre maison,</span></span>
              <span className="ligne"><span style={delai(170)}>entre de bonnes mains.</span></span>
            </h1>
            <p className="entree mx-auto mt-6 max-w-lg text-lg leading-relaxed text-gris" style={delai(280)}>
              Des prestataires vérifiés près de chez vous, un prix connu d&apos;avance, et un paiement versé seulement quand le travail est validé.
            </p>
            <form action="/demande/nouvelle" className="entree mx-auto mt-8 flex max-w-xl items-center gap-1 rounded-full border border-black/10 bg-papier p-1.5 pl-2 shadow-[var(--shadow-flottante)]" style={delai(360)}>
              <select name="categorie" aria-label="Service" className="min-w-0 flex-1 rounded-full bg-transparent px-3 py-2.5 text-base outline-none">
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <span className="h-6 w-px shrink-0 bg-filet" aria-hidden />
              <select name="commune" aria-label="Commune" className="min-w-0 flex-1 rounded-full bg-transparent px-3 py-2.5 text-base outline-none" defaultValue={user?.commune ?? "Cayenne"}>
                {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button className="group flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet text-white shadow-[var(--shadow-violet)] transition-transform duration-150 ease-out active:scale-90" aria-label="Publier ma demande">
                <ArrowRight className="h-5 w-5 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
              </button>
            </form>
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {RACCOURCIS.map((id, i) => (
                <li key={id} className="entree" style={delai(440 + i * 40)}>
                  <Link href={`/services/${id}`} className="pill transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[var(--shadow-flottante)] pointer-fine:hover:-translate-y-0.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-toile"><CategoryIcon category={id} className="h-4 w-4" /></span>
                    {getCategory(id)!.name}
                  </Link>
                </li>
              ))}
            </ul>
            <ConstellationCompacte />
          </div>
        </div>
      </section>

      {/* ——— Chiffres réels et fil des dernières missions (remplace « Comment ça marche ») ——— */}
      <div className="bg-papier">
        <Activite evenements={evenements} chiffres={chiffres} />
      </div>

      {/* ——— Services ——— */}
      <section className="container-app py-16 sm:py-20">
        <Link href="/prestataires" className="group inline-flex items-center gap-1">
          <h2 className="heading text-3xl sm:text-[40px]">Services populaires</h2>
          <ChevronRight className="h-7 w-7 transition-transform duration-200 ease-out group-hover:translate-x-1" />
        </Link>
        <Reveal className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2">
          <Link href="/services/menage" className="scene group relative col-span-2 flex min-h-[260px] flex-col justify-between overflow-hidden p-7 lg:row-span-2">
            <div>
              <p className="text-sm text-violet-voile">Le plus demandé</p>
              <p className="display mt-2 text-4xl sm:text-5xl">Ménage</p>
              <p className="mt-2 max-w-xs text-white/70">{menage.pitch}</p>
            </div>
            <div className="flex items-end justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-encre">dès {euros(menage.minHourly)}/h <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" /></span>
              <CategoryIcon category="menage" className="h-28 w-28 stroke-[0.9] text-violet-voile transition-transform duration-500 ease-out pointer-fine:group-hover:-rotate-6 pointer-fine:group-hover:scale-105 sm:h-36 sm:w-36" />
            </div>
          </Link>
          {VEDETTES.map((id) => {
            const c = getCategory(id)!;
            return (
              <Link key={id} href={`/services/${id}`} className="card group flex flex-col p-2 transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[var(--shadow-flottante)] pointer-fine:hover:-translate-y-1">
                <span className="flex aspect-[4/3] items-center justify-center rounded-[var(--radius-interieur)] bg-toile">
                  <CategoryIcon category={id} className="h-12 w-12 stroke-[1.2] transition-transform duration-300 ease-out pointer-fine:group-hover:scale-110" />
                </span>
                <span className="px-2 pb-2 pt-3">
                  <span className="block text-[15px] font-medium leading-tight tracking-[-0.02em]">{c.name}</span>
                  <span className="mt-0.5 block text-xs text-gris">dès {euros(c.minHourly)}/h</span>
                </span>
              </Link>
            );
          })}
        </Reveal>
        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.id !== "menage" && !VEDETTES.includes(c.id)).map((c) => (
            <Link key={c.id} href={`/services/${c.id}`} className="pill py-1 pl-1 text-sm transition-[box-shadow] duration-200 hover:shadow-[var(--shadow-flottante)]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-toile"><CategoryIcon category={c.id} className="h-3.5 w-3.5" /></span>
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* ——— Estimateur interactif ——— */}
      <section id="estimer" className="container-app pb-16 sm:pb-20">
        <Estimateur disponibles={disponibles} communeParDefaut={user?.commune ?? "Cayenne"} />
      </section>

      {/* ——— Engagements (remplace « Ce qui change ») ——— */}
      <section className="container-app pb-16 sm:pb-20">
        <div className="max-w-2xl">
          <h2 className="heading text-3xl sm:text-[40px] sm:leading-[1.05]">Six engagements, écrits noir sur blanc.</h2>
          <p className="mt-3 text-lg text-gris">Ce que les clients et les prestataires reprochent aux plateformes de services, et ce que nous faisons à la place.</p>
        </div>
        <div className="mt-8">
          <Engagements />
        </div>
      </section>

      {/* ——— Prestataires mis en avant ——— */}
      {vedettes.length > 0 && (
        <section className="container-app pb-16 sm:pb-20">
          <Link href="/prestataires" className="group inline-flex items-center gap-1">
            <h2 className="heading text-3xl sm:text-[40px]">Ils ont la cote</h2>
            <ChevronRight className="h-7 w-7 transition-transform duration-200 ease-out group-hover:translate-x-1" />
          </Link>
          <div className="mt-7">
            <Rail label="Prestataires les mieux notés">
              {vedettes.map((p) => (
                <li key={p.id} className="w-[220px] shrink-0 snap-start">
                  <Link href={`/prestataires/${p.id}`} className="card group block p-2 transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[var(--shadow-flottante)] pointer-fine:hover:-translate-y-1">
                    <span className="relative flex aspect-square items-center justify-center rounded-[var(--radius-interieur)] bg-toile">
                      <span className="transition-transform duration-300 ease-out pointer-fine:group-hover:scale-105"><Avatar user={p} size={88} /></span>
                      {p.idStatus === "VERIFIED" && <BadgeCheck className="absolute right-3 top-3 h-5 w-5 text-violet" aria-label="Vérifié" />}
                    </span>
                    <span className="block px-2 pb-2 pt-3">
                      <span className="block text-[15px] font-medium tracking-[-0.02em]">{p.firstName} {p.lastName[0]}.</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-gris">
                        <Star className="h-3 w-3" fill="#000" stroke="#000" /> {p.stats.rating.toFixed(1).replace(".", ",")} ({p.stats.reviews}) · {p.commune}
                      </span>
                      <span className="mt-3 flex gap-0.5">
                        {p.skills.slice(0, 4).map((s) => (
                          <span key={s.category} className="flex h-9 w-9 items-center justify-center rounded-xl bg-toile" title={getCategory(s.category)?.name}>
                            <CategoryIcon category={s.category} className="h-4 w-4" />
                          </span>
                        ))}
                        <span className="ml-auto self-center text-sm font-medium tabular-nums">{euros(Math.min(...p.skills.map((s) => s.hourlyRate)))}<span className="text-xs text-gris">/h</span></span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </Rail>
          </div>
        </section>
      )}

      {/* ——— Deux cartes : Pass Sérénité et prestataires ——— */}
      <section className="container-app pb-16 sm:pb-20">
        <Reveal className="grid gap-4 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[var(--radius-carte)] bg-encre p-8 text-white shadow-[var(--shadow-douce)] sm:p-10">
            <p className="text-sm text-violet-voile">Pass Sérénité</p>
            <h2 className="display mt-3 text-4xl text-white sm:text-5xl">0 € de frais, toute l&apos;année.</h2>
            <p className="mt-4 max-w-md text-white/70">Missions récurrentes planifiées, paiement automatique, support prioritaire. Sans engagement.</p>
            <p className="mt-6 text-3xl font-medium tracking-[-0.05em]">{euros(SERENITY_MONTHLY_PRICE)}<span className="text-base text-white/60"> / mois</span></p>
            <Link href="/pass-serenite" className="btn mt-6 bg-papier px-6 py-3 text-encre hover:bg-toile">Découvrir le Pass</Link>
            <div aria-hidden className="astre absolute right-6 top-8 hidden rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur sm:block" style={{ "--delai": "200ms", "--duree-flotte": "6s", "--amplitude": "-8px" } as Style}>
              Frais de service : <span className="font-medium">0 €</span>
            </div>
          </div>
          <div className="card flex flex-col justify-between p-8 sm:p-10">
            <div>
              <p className="text-sm text-violet">Prestataires</p>
              <h2 className="display mt-3 text-4xl sm:text-5xl">Gagnez plus en rendant service.</h2>
              <p className="mt-4 max-w-md text-gris">12 % de commission sur la main-d&apos;œuvre seulement, rien sur vos déplacements ni vos fournitures. Paiement garanti dès la validation.</p>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <Link href="/devenir-prestataire" className="btn-primary group px-6 py-3">
                Proposer mes services <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
              </Link>
              <div className="flex">
                {providers.slice(0, 5).map((p, i) => (
                  <span key={p.id} className="-ml-3 rounded-full ring-4 ring-papier first:ml-0" style={{ zIndex: 5 - i }}>
                    <Avatar user={p} size={44} />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ——— Couverture ——— */}
      <section className="container-app pb-20">
        <div className="card p-8 sm:p-10">
          <h2 className="heading text-3xl sm:text-[40px] sm:leading-[1.05]">De Saint-Laurent-du-Maroni à Saint-Georges.</h2>
          <p className="mt-3 max-w-2xl text-gris">Y compris le fleuve : dans les communes sans accès routier, seuls les prestataires présents sur place reçoivent les demandes.</p>
          <Reveal className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {BASSINS.map((b) => (
              <div key={b.name}>
                <h3 className="text-sm font-medium">{b.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {b.communes.map((c) => (
                    <li key={c} className="rounded-full bg-toile px-3 py-1 text-xs">{c}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Reveal>
          <p className="mt-8 text-xs text-gris">
            Crédit d&apos;impôt de 50 % pour les services à la personne réalisés par un prestataire déclaré (ménage, jardinage, petit bricolage, garde d&apos;enfants, soutien scolaire, aide aux seniors, assistance informatique).
          </p>
        </div>
      </section>
    </>
  );
}
