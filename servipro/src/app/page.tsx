import Link from "next/link";
import { ArrowRight, BadgeCheck, EyeOff, HandCoins, Lock, MessageCircleOff, Scale, Search, Sparkles, Undo2 } from "lucide-react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { BASSINS, COMMUNE_NAMES } from "@/lib/guyane";
import { euros } from "@/lib/format";
import { searchProviders } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProviderCard } from "@/components/ProviderCard";
import { Avatar } from "@/components/Avatar";
import { SERENITY_MONTHLY_PRICE } from "@/lib/pricing";
import { APP_NAME } from "@/lib/constants";
import { Reveal } from "@/components/Reveal";

const PROMISES = [
  { Icon: Lock, title: "Payé seulement quand vous validez", text: "Votre argent reste en séquestre. Le prestataire est payé quand vous confirmez que le travail est fait, ou 72 h après sans signalement." },
  { Icon: Undo2, title: "Frais remboursés, vraiment", text: "Prestataire absent ou annulation de sa part : 100 % remboursé, frais de service compris. Votre demande repart en ligne avec les autres offres." },
  { Icon: EyeOff, title: "Votre numéro reste privé", text: "Messagerie intégrée, coordonnées masquées, adresse transmise seulement après paiement." },
  { Icon: MessageCircleOff, title: "Avis sans représailles", text: "Double aveugle : chacun note sans voir la note de l'autre. Publication quand les deux ont noté, ou au bout de 14 jours." },
  { Icon: Scale, title: "Litige tranché sous 48 h", text: "Un signalement gèle le paiement. Notre équipe décide sous 48 h : remboursement total, partiel ou versement." },
  { Icon: HandCoins, title: "Juste prix, des deux côtés", text: "8 % de frais client, 12 % de commission sur la seule main-d'œuvre, affichés à tous. Un tarif plancher par service." },
];

const QUICK = ["menage", "jardinage", "climatisation", "bricolage", "garde-enfants"];
const POPULAR = ["menage", "jardinage", "climatisation", "bricolage", "haute-pression", "demenagement", "garde-enfants", "cours"];

export default async function Home() {
  const [user, providers] = await Promise.all([getCurrentUser(), searchProviders({})]);
  const featured = providers.filter((p) => p.stats.reviews > 0).slice(0, 4);
  const portraits = providers.slice(0, 4);

  return (
    <>
      {/* Scène d'accueil */}
      <section className="bg-carbon text-white">
        <div className="container-app grid gap-10 py-14 md:grid-cols-[1.25fr_1fr] md:items-center md:py-20">
          <div>
            <p className="entree text-sm font-semibold text-white/70">Services à domicile, de Saint-Laurent-du-Maroni à Saint-Georges</p>
            <h1 style={{ "--delai": "50ms" } as React.CSSProperties} className="entree display mt-4 text-[44px] text-white sm:text-6xl lg:text-[72px]">
              Le bon prestataire, partout en Guyane<span className="text-vert">.</span>
            </h1>
            <p style={{ "--delai": "90ms" } as React.CSSProperties} className="entree mt-5 max-w-xl text-base text-white/75 sm:text-lg">
              Décrivez votre besoin, comparez les offres de prestataires vérifiés près de chez vous, et ne payez qu&apos;une fois le travail validé.
            </p>
            <form action="/demande/nouvelle" style={{ "--delai": "120ms" } as React.CSSProperties} className="entree mt-7 flex max-w-2xl flex-col gap-2 rounded bg-papier p-2 text-carbon sm:flex-row sm:items-center sm:gap-0 sm:p-1">
              <select name="categorie" aria-label="Service" className="min-w-0 flex-1 rounded border-0 bg-transparent px-4 py-3 text-base outline-none sm:border-r sm:border-brume">
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select name="commune" aria-label="Commune" className="min-w-0 flex-1 rounded border-0 bg-transparent px-4 py-3 text-base outline-none" defaultValue={user?.commune ?? "Cayenne"}>
                {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button className="flex h-12 shrink-0 items-center justify-center gap-2 rounded bg-carbon px-4 font-bold text-white transition hover:bg-ardoise active:scale-[0.97] sm:w-12 sm:px-0" aria-label="Publier ma demande">
                <Search className="h-5 w-5" /><span className="sm:hidden">Publier ma demande</span>
              </button>
            </form>
            <div style={{ "--delai": "145ms" } as React.CSSProperties} className="entree mt-5 flex flex-wrap gap-3">
              {QUICK.map((id) => (
                <Link key={id} href={`/demande/nouvelle?categorie=${id}`} className="pill-vert">
                  {getCategory(id)!.name}<ArrowRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Démonstration du produit : estimation et offres comparées */}
          <div className="hidden md:block">
            <div style={{ "--delai": "165ms" } as React.CSSProperties} className="entree rounded-[var(--radius-carte)] bg-papier p-6 text-carbon">
              <p className="text-sm font-semibold text-graphite">Estimation instantanée</p>
              <p className="mt-1 text-xl font-semibold tracking-[-0.02em]">Débroussaillage · 500 m² de friche</p>
              <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-brume py-4 text-center">
                <Stat label="Durée estimée" value="4 h 30" />
                <Stat label="Tarif conseillé" value="23 €/h" />
                <Stat label="Offres reçues" value="3" />
              </dl>
              <ul className="mt-4 space-y-2">
                {[["Jordan L.", "Cayenne", 10350], ["Alexis E.", "Macouria", 10200], ["Chong Y.", "Roura", 10600]].map(([n, c, p], i) => (
                  <li key={String(n)} className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm ${i === 0 ? "border border-vert" : "border border-brume"}`}>
                    <span><span className="font-semibold">{n}</span> <span className="text-graphite">· {c}</span></span>
                    <span className="font-bold tabular-nums">{euros(Number(p))}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-fumee">Prix total affiché d&apos;emblée, déplacement et frais compris.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bandeau d'icônes de catégories */}
      <section className="border-b border-brume">
        <div className="container-app">
          <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 py-8 sm:mx-0 sm:grid sm:grid-cols-6 sm:px-0 lg:grid-cols-11">
            {CATEGORIES.map((c) => (
              <li key={c.id} className="w-24 shrink-0 snap-start sm:w-auto">
                <Link href={`/services/${c.id}`} className="group flex flex-col items-center gap-3 rounded-lg px-1 py-2 text-center">
                  <CategoryIcon category={c.id} className="h-8 w-8 stroke-[1.4] text-carbon transition group-hover:text-vert-texte" />
                  <span className="text-sm leading-tight text-ardoise group-hover:text-carbon">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Services populaires : cartes sur scène vert sombre */}
      <section className="container-app py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="heading text-3xl sm:text-[40px]">Services populaires</h2>
          <Link href="/prestataires" className="hidden text-sm font-semibold text-vert-texte sm:inline">Tous les prestataires</Link>
        </div>
        <Reveal as="ul" className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pb-4 sm:mx-0 sm:px-0">
          {POPULAR.map((id) => {
            const c = getCategory(id)!;
            return (
              <li key={id} className="w-[200px] shrink-0 snap-start">
                <Link href={`/services/${id}`} className="scene group relative flex h-[250px] flex-col overflow-hidden px-4 pt-6">
                  <span className="text-base font-semibold leading-snug">{c.name}</span>
                  <span className="mt-1 text-sm text-white/70">dès {euros(c.minHourly)}/h</span>
                  <CategoryIcon category={id} className="absolute -bottom-3 -right-3 h-32 w-32 stroke-[1] text-vert transition-transform duration-300 ease-out pointer-fine:group-hover:-translate-x-1.5 pointer-fine:group-hover:-translate-y-1.5" />
                </Link>
              </li>
            );
          })}
        </Reveal>
      </section>

      {/* Ce qui change : rangée d'avantages sans cartes */}
      <section className="container-app pb-14">
        <h2 className="heading text-3xl sm:text-[40px]">Ce qui change avec {APP_NAME}</h2>
        <p className="mt-2 max-w-2xl text-graphite">Nous avons écouté les clients et les prestataires des plateformes existantes. Voici ce que nous faisons autrement.</p>
        <Reveal className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {PROMISES.map(({ Icon, title, text }) => (
            <div key={title} className="flex gap-3">
              <Icon className="h-8 w-8 shrink-0 stroke-[1.4] text-carbon" />
              <div>
                <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ardoise">{text}</p>
              </div>
            </div>
          ))}
        </Reveal>
        <Link href="/garanties" className="mt-8 inline-flex items-center gap-1 text-sm font-semibold text-vert-texte">Toutes nos garanties <ArrowRight className="h-4 w-4" /></Link>
      </section>

      {/* Comment ça marche */}
      <section className="border-y border-brume py-14">
        <div className="container-app">
          <h2 className="heading text-3xl sm:text-[40px]">Comment ça marche</h2>
          <Reveal as="ol" className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Décrivez", "Quelques questions simples : on estime la durée et le budget pour vous."],
              ["Comparez", "Des offres au prix total, avec avis certifiés, fiabilité et langues parlées."],
              ["Réservez", "Payez en ligne : l'argent est bloqué en séquestre, l'adresse est transmise au prestataire."],
              ["Validez", "Travail fait ? Vous validez et le prestataire est payé. Un souci ? Le paiement est gelé."],
            ].map(([t, d], i) => (
              <li key={t}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-carbon text-sm font-bold">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ardoise">{d}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Prestataires mis en avant */}
      {featured.length > 0 && (
        <section className="container-app py-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="heading text-3xl sm:text-[40px]">Ils ont la cote</h2>
            <Link href="/prestataires" className="text-sm font-semibold text-vert-texte">Voir tous les prestataires</Link>
          </div>
          <Reveal className="mt-6 grid gap-3 md:grid-cols-2">
            {featured.map((p) => <ProviderCard key={p.id} p={p} />)}
          </Reveal>
        </section>
      )}

      {/* Bandeau Pass Sérénité, scène vert sombre */}
      <section className="bg-foret text-white">
        <div className="container-app grid gap-8 py-16 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="text-sm font-semibold text-vert">Pass Sérénité</p>
            <h2 className="display mt-3 text-4xl text-white sm:text-5xl">0 € de frais de service, toute l&apos;année.</h2>
            <p className="mt-4 max-w-xl text-white/75">Missions récurrentes planifiées (ménage chaque semaine, jardin chaque mois), paiement automatique et support prioritaire, pour {euros(SERENITY_MONTHLY_PRICE)} par mois, sans engagement.</p>
          </div>
          <div className="md:justify-self-end">
            <Link href="/pass-serenite" className="btn border-[1.5px] border-white bg-transparent px-6 py-3 text-white hover:bg-white hover:text-carbon">Découvrir le Pass</Link>
          </div>
        </div>
      </section>

      {/* Bandeau prestataires, scène carbone avec portraits superposés */}
      <section className="bg-carbon text-white">
        <div className="container-app grid gap-10 py-16 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="text-sm font-semibold text-vert">Prestataires</p>
            <h2 className="display mt-3 text-4xl text-white sm:text-5xl">Gagnez plus en rendant service.</h2>
            <p className="mt-4 max-w-xl text-white/75">Commission de 12 % sur la main-d&apos;œuvre seulement, rien sur vos déplacements ni vos fournitures. Paiement garanti dès la validation, ou automatiquement après 72 h.</p>
            <Link href="/devenir-prestataire" className="btn mt-7 border-[1.5px] border-white bg-transparent px-6 py-3 text-white hover:bg-white hover:text-carbon">Proposer mes services</Link>
          </div>
          <Reveal as="ul" className="flex overflow-hidden pb-1 md:justify-self-end">
            {portraits.map((p, i) => (
              <li key={p.id} className="-ml-4 w-[96px] shrink-0 first:ml-0 sm:w-[120px] lg:w-[140px]" style={{ zIndex: i + 1 }}>
                <div className="rounded-xl border border-carbon bg-ardoise p-3 shadow-[var(--shadow-scene)]">
                  <div className="flex aspect-square items-center justify-center rounded-lg bg-carbon">
                    <Avatar user={p} size={56} />
                  </div>
                  <p className="mt-2 truncate text-sm font-semibold">{p.firstName}</p>
                  <p className="truncate text-xs text-white/60">{getCategory(p.skills[0]?.category)?.name}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Couverture */}
      <section className="container-app py-14">
        <h2 className="heading text-3xl sm:text-[40px]">Toute la Guyane, y compris le fleuve</h2>
        <Reveal className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {BASSINS.map((b) => (
            <div key={b.name} className="border-t border-carbon pt-3">
              <h3 className="font-semibold">{b.name}</h3>
              <p className="mt-1 text-sm text-graphite">{b.communes.join(", ")}</p>
            </div>
          ))}
        </Reveal>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ardoise">
          <li className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-vert-texte" />Prestataires vérifiés</li>
          <li className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-vert-texte" />Paiement en séquestre</li>
          <li className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-vert-texte" />Crédit d&apos;impôt de 50 %*</li>
        </ul>
        <p className="mt-3 text-xs text-fumee">
          Communes sans accès routier : seuls les prestataires qui y habitent ou s&apos;y rendent régulièrement reçoivent les demandes.
          *Pour les services à la personne réalisés par un prestataire déclaré (ménage, jardinage, petit bricolage, garde d&apos;enfants, soutien scolaire, aide aux seniors, assistance informatique).
        </p>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="text-2xl font-semibold tracking-[-0.03em]">{value}</dd>
      <p className="text-[11px] text-fumee">{label}</p>
    </div>
  );
}
