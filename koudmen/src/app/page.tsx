import Link from "next/link";
import { ArrowRight, BadgeCheck, EyeOff, HandCoins, Lock, MessageCircleOff, Scale, Sparkles, Undo2 } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { BASSINS, COMMUNE_NAMES } from "@/lib/guyane";
import { euros } from "@/lib/format";
import { searchProviders } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { CategoryBadge } from "@/components/CategoryIcon";
import { ProviderCard } from "@/components/ProviderCard";
import { SERENITY_MONTHLY_PRICE } from "@/lib/pricing";
import { APP_NAME } from "@/lib/constants";

const PROMISES = [
  { Icon: Lock, title: "Payé seulement quand vous validez", text: "Votre argent reste en séquestre. Le prestataire est payé quand vous confirmez que le travail est fait (ou 72 h après, sans signalement)." },
  { Icon: Undo2, title: "Frais remboursés, vraiment", text: "Prestataire absent ou annulation de sa part : 100 % remboursé, frais de service compris. Et votre demande repart en ligne avec les autres offres." },
  { Icon: EyeOff, title: "Votre numéro reste privé", text: "Messagerie intégrée, coordonnées masquées, adresse transmise seulement après paiement. Vous partagez votre numéro si vous le décidez." },
  { Icon: MessageCircleOff, title: "Avis sans représailles", text: "Avis en double aveugle : chacun note sans voir la note de l'autre. Publication quand les deux ont noté, ou au bout de 14 jours." },
  { Icon: Scale, title: "Litige tranché sous 48 h", text: "Un signalement gèle le paiement. Notre équipe décide sous 48 h : remboursement total, partiel ou versement." },
  { Icon: HandCoins, title: "Juste prix, des deux côtés", text: "8 % de frais client, 12 % de commission prestataire sur la seule main-d'œuvre, affichés à tous. Plancher horaire pour que chaque mission paie correctement." },
];

export default async function Home() {
  const [user, providers] = await Promise.all([getCurrentUser(), searchProviders({})]);
  const featured = providers.filter((p) => p.stats.reviews > 0).slice(0, 4);

  return (
    <>
      {/* Accroche */}
      <section className="relative overflow-hidden bg-marine text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-ciel-400/20 blur-3xl" aria-hidden />
        <div className="container-app relative grid gap-10 py-12 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <p className="chip bg-white/10 text-brand-100">De Saint-Laurent-du-Maroni à Saint-Georges</p>
            <h1 className="heading mt-4 text-4xl leading-[1.05] text-white sm:text-5xl">
              Des services à domicile fiables, <span className="text-ciel-300">partout en Guyane.</span>
            </h1>
            <p className="mt-4 max-w-lg text-lg text-brand-100">
              Ménage, débroussaillage, climatisation, bricolage, garde d&apos;enfants… Décrivez votre besoin, recevez des offres de prestataires vérifiés près de chez vous et ne payez qu&apos;une fois le travail validé.
            </p>
            <form action="/demande/nouvelle" className="mt-6 grid gap-2 rounded-2xl bg-white p-2 text-encre shadow-xl sm:grid-cols-[1fr_1fr_auto]">
              <select name="categorie" aria-label="Service" className="input border-0 bg-slate-50">
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select name="commune" aria-label="Commune" className="input border-0 bg-slate-50" defaultValue={user?.commune ?? "Cayenne"}>
                {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button className="btn-accent py-3">Publier ma demande</button>
            </form>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-100">
              <li className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-ciel-300" />Prestataires vérifiés</li>
              <li className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-ciel-300" />Paiement en séquestre</li>
              <li className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-ciel-300" />−50 % de crédit d&apos;impôt*</li>
            </ul>
          </div>
          <div className="hidden md:block">
            <div className="card rotate-1 p-5 text-encre shadow-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estimation instantanée</p>
              <p className="mt-1 font-display text-xl font-bold">Débroussaillage · 500 m² de friche</p>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <Stat label="Durée estimée" value="5 h" />
                <Stat label="Tarif conseillé" value="23 €/h" />
                <Stat label="Offres reçues" value="3" />
              </div>
              <div className="mt-4 space-y-2">
                {["Jordan L. · 4,8 ★ · Cayenne", "Alexis E. · 5,0 ★ · Macouria", "Chong Y. · 5,0 ★ · Roura"].map((t, i) => (
                  <div key={t} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <span>{t}</span>
                    <span className="font-bold">{euros([12650, 12600, 11000][i])}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">Prix total affiché d&apos;emblée, déplacement et frais compris.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Catégories */}
      <section className="container-app py-12">
        <h2 className="heading text-2xl sm:text-3xl">De quoi avez-vous besoin ?</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/services/${c.id}`} className="card group flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
              <CategoryBadge category={c.id} />
              <div>
                <h3 className="font-semibold group-hover:text-brand-700">{c.name}</h3>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{c.pitch}</p>
              </div>
              <p className="mt-auto text-xs font-medium text-slate-600">dès {euros(c.minHourly)}/h{c.sap && <span className="text-emerald-700"> · crédit d&apos;impôt</span>}</p>
            </Link>
          ))}
          <Link href="/demande/nouvelle" className="flex flex-col justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-300 p-4 text-brand-700 hover:bg-brand-50">
            <span className="font-semibold">Autre besoin ?</span>
            <span className="inline-flex items-center gap-1 text-sm">Décrivez-le <ArrowRight className="h-4 w-4" /></span>
          </Link>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="bg-white py-12">
        <div className="container-app">
          <h2 className="heading text-2xl sm:text-3xl">Comment ça marche</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              ["Décrivez", "Quelques questions simples : on estime la durée et le budget pour vous."],
              ["Comparez", "Recevez des offres au prix total, avec avis certifiés, fiabilité et langues parlées."],
              ["Réservez", "Payez en ligne : l'argent est bloqué en séquestre, l'adresse est transmise au prestataire."],
              ["Validez", "Travail fait ? Vous validez et le prestataire est payé. Un souci ? Signalez-le, le paiement est gelé."],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-fond p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 font-semibold text-white">{i + 1}</span>
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Garanties */}
      <section className="container-app py-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Ce qui change avec {APP_NAME}</p>
            <h2 className="heading text-2xl sm:text-3xl">On a écouté les clients et les prestataires</h2>
          </div>
          <Link href="/garanties" className="text-sm font-semibold text-brand-700">Toutes nos garanties →</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROMISES.map(({ Icon, title, text }) => (
            <div key={title} className="card p-5">
              <Icon className="h-7 w-7 text-brand-600" />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prestataires */}
      {featured.length > 0 && (
        <section className="container-app pb-12">
          <div className="flex items-end justify-between">
            <h2 className="heading text-2xl sm:text-3xl">Ils ont la cote</h2>
            <Link href="/prestataires" className="text-sm font-semibold text-brand-700">Voir tous les prestataires →</Link>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {featured.map((p) => <ProviderCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      {/* Pass Sérénité + prestataires */}
      <section className="container-app grid gap-4 pb-12 md:grid-cols-2">
        <div className="rounded-3xl bg-marine p-6 text-white sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide">Pass Sérénité</p>
          <h2 className="heading mt-1 text-2xl text-white">0 € de frais de service, toute l&apos;année</h2>
          <p className="mt-2 text-sm">Missions récurrentes planifiées (ménage chaque semaine, jardin chaque mois), paiement automatique, support prioritaire. {euros(SERENITY_MONTHLY_PRICE)}/mois, sans engagement.</p>
          <Link href="/pass-serenite" className="btn mt-4 bg-white text-marine hover:bg-brand-50">Découvrir le Pass</Link>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Prestataires</p>
          <h2 className="heading mt-1 text-2xl">Gagnez plus en rendant service</h2>
          <p className="mt-2 text-sm text-brand-900">Commission de 12 % sur la main-d&apos;œuvre seulement, rien sur vos déplacements ni vos fournitures. Paiement garanti dès la validation, ou automatiquement après 72 h.</p>
          <Link href="/devenir-prestataire" className="btn-primary mt-4">Proposer mes services</Link>
        </div>
      </section>

      {/* Couverture */}
      <section className="container-app pb-4">
        <h2 className="heading text-2xl">Toute la Guyane, y compris le fleuve</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BASSINS.map((b) => (
            <div key={b.name} className="card p-4">
              <h3 className="font-semibold">{b.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{b.communes.join(" · ")}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Communes sans accès routier : seuls les prestataires qui y habitent ou qui s&apos;y rendent régulièrement reçoivent les demandes.
          *Crédit d&apos;impôt de 50 % pour les services à la personne réalisés par un prestataire déclaré (ménage, jardinage, petit bricolage, garde d&apos;enfants, soutien scolaire, aide aux seniors, assistance informatique).
        </p>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-brand-50 p-2">
      <p className="font-display text-xl font-bold text-brand-700">{value}</p>
      <p className="text-[11px] text-slate-500">{label}</p>
    </div>
  );
}
