import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Camera, Check, CircleCheck, FileText, Handshake, MessageCircle, Plus, Toolbox, X } from "lucide-react";
import { CommuneOptions } from "@/components/commune-select";
import { ListingCard } from "@/components/listing-card";
import { EmptyState, imageUrl } from "@/components/ui";
import { communeName } from "@/lib/guyane";
import { formatEuros } from "@/lib/money";
import { serviceFeePercent, stripeEnabled } from "@/lib/config";
import { CATEGORIES } from "@/lib/guyane";
import { countActiveListings, searchListings } from "@/lib/services/listings";
import { CategoryIcon } from "@/components/category-icon";
import { CountUp } from "@/components/reveal";

export const dynamic = "force-dynamic";

// Page construite sur l'angle retenu (replica/launch/landing.md) : question gratuite,
// aucune commission en main propre. Pas de faux chiffres ni de faux témoignages.

const steps = [
  { icon: <MessageCircle />, title: "Posez votre question", text: "Écrivez au propriétaire gratuitement, sans carte bancaire : état, accessoires, lieu de retrait." },
  { icon: <CalendarDays />, title: "Demandez vos dates", text: "Il a 48 h pour répondre. S'il refuse ou ne répond pas, Zouti vous montre d'autres annonces libres." },
  { icon: <Handshake />, title: "Récupérez, photographiez, rendez", text: "Le jour J, vous donnez votre code de remise, vous prenez l'état des lieux en photos, puis vous rendez le matériel." },
];

// Comparatif tiré des engagements du site (pas de chiffres inventés sur les concurrents).
const comparison = [
  { label: "Poser une question", elsewhere: "Il faut souvent payer ou réserver avant de pouvoir écrire", zouti: "Gratuit, sans carte bancaire, avant toute demande" },
  { label: "Les frais", elsewhere: "Sur une location à 10 €, les frais peuvent dépasser 4 €", zouti: "0 % de commission en main propre" },
  { label: "L'annulation", elsewhere: "Des règles enfouies dans l'aide, des remboursements qui traînent", zouti: "Gratuite jusqu'à la veille, date exacte affichée avant l'envoi" },
  { label: "L'état du matériel", elsewhere: "Rien de prévu en cas de désaccord", zouti: "Photos datées à la remise et au retour, reprises dans le contrat" },
  { label: "La réponse", elsewhere: "On attend sans savoir", zouti: "48 h pour répondre, rappel au propriétaire, d'autres annonces si c'est non" },
  { label: "La remise", elsewhere: "La location démarre à la réservation", zouti: "Code de remise : la location démarre quand vous avez le matériel" },
];

const getFaq = () => [
  {
    q: "Et si le matériel revient abîmé ?",
    a: "Vous faites l'état des lieux en photos ensemble à la remise et au retour, la caution est convenue à l'avance, et le contrat de location est accepté en ligne par vous deux. Si vous ne vous entendez pas, signalez le problème depuis la réservation : l'équipe Zouti s'appuie sur les photos, le contrat et la conversation. Zouti n'est pas une assurance : vérifiez aussi votre responsabilité civile.",
  },
  {
    q: "Dois-je payer en ligne ?",
    a: stripeEnabled()
      ? "Non. Par défaut, tout se règle en main propre, sans frais. Quand un propriétaire active le paiement par carte, vous posez une empreinte bancaire avec la demande et vous n'êtes débité que s'il accepte."
      : "Non. Aujourd'hui, tout se règle en main propre avec le propriétaire, sans frais (espèces, virement, Wero…). Le paiement par carte arrivera bientôt, au choix du propriétaire : vous poserez alors une empreinte bancaire avec la demande, débitée seulement s'il accepte.",
  },
  {
    q: "Que se passe-t-il si le propriétaire ne répond pas ?",
    a: "Il est relancé avant l'expiration de la demande (48 h). Si elle expire ou s'il refuse, vous voyez tout de suite les annonces libres aux mêmes dates, les plus proches d'abord.",
  },
  {
    q: "Ça marche hors de l'île de Cayenne ?",
    a: "Oui : les 22 communes sont couvertes, de Saint-Laurent à Saint-Georges, de Kourou à Maripasoula. Le site est léger, s'installe sur le téléphone comme une appli et tient sur une connexion lente.",
  },
  {
    q: "Comment je reçois l'argent quand je loue ?",
    a: stripeEnabled()
      ? "En main propre, directement de la main du locataire. En paiement par carte, la location est virée sur votre compte bancaire dès que vous confirmez la remise avec le code du locataire."
      : "En main propre, directement de la main du locataire, sans commission. Quand le paiement par carte sera disponible, la location sera virée sur votre compte bancaire dès que vous confirmerez la remise avec le code du locataire.",
  },
];

export default async function HomePage() {
  const [{ items: latest }, total] = await Promise.all([searchListings({ pageSize: 7 }), countActiveListings()]);
  const fee = serviceFeePercent();

  const hero = latest.find((l) => l.coverImageId);

  return (
    <>
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:py-16 lg:grid-cols-[1.25fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <p className="z-rise inline-flex rounded-full bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700 sm:text-sm">
              Location entre voisins · partout en Guyane
            </p>
            <h1 className="z-rise mt-5 max-w-2xl text-[44px] leading-[0.92] sm:text-7xl lg:text-[84px]" style={{ "--d": "120ms" } as React.CSSProperties}>Louez le matériel de vos voisins.</h1>
            <p className="z-rise mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-xl" style={{ "--d": "240ms" } as React.CSSProperties}>
              Débroussailleuse, karcher, groupe électrogène, kayak… Écrivez gratuitement au propriétaire, réglez en main propre :
              zéro commission.
            </p>
            <form
              action="/recherche"
              className="z-rise mt-7 grid max-w-2xl gap-2 rounded-3xl border border-line bg-white p-2 shadow-[0_10px_30px_-18px_rgb(6_63_45/.35)] sm:grid-cols-[1fr_190px_auto] sm:rounded-full"
              style={{ "--d": "360ms" } as React.CSSProperties}
              role="search"
            >
              <label className="sr-only" htmlFor="hero-q">Quel outil cherchez-vous ?</label>
              <input id="hero-q" name="q" type="search" placeholder="Quel outil cherchez-vous ?" className="input rounded-full border-0 bg-transparent pl-5 focus:ring-0" />
              <label className="sr-only" htmlFor="hero-commune">Commune</label>
              <select id="hero-commune" name="commune" className="input rounded-full border-0 bg-transparent sm:border-l sm:rounded-none sm:border-line" defaultValue="">
                <option value="">Toute la Guyane</option>
                <CommuneOptions />
              </select>
              <button type="submit" className="btn-primary px-7 py-3 text-base">Trouver</button>
            </form>
            <ul className="z-rise mt-6 flex flex-wrap gap-x-7 gap-y-2 text-sm text-muted" style={{ "--d": "480ms" } as React.CSSProperties}>
              <li>
                <strong className="mr-1 text-xl font-black text-brand-700"><CountUp value={total} /></strong>
                {total > 1 ? "annonces en ligne" : "annonce en ligne"}
              </li>
              <li><strong className="mr-1 text-xl font-black text-brand-700"><CountUp value={22} /></strong>communes</li>
              <li><strong className="mr-1 text-xl font-black text-brand-700">0 %</strong>de commission en main propre</li>
            </ul>
          </div>
          {hero ? (
            <Link href={`/annonces/${hero.id}`} className="z-rise group relative hidden overflow-hidden rounded-[28px] lg:block" style={{ "--d": "200ms" } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(hero.coverImageId!)} alt={hero.title} className="z-zoom h-[480px] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="z-float absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 shadow-lg">
                <span className="min-w-0">
                  <span className="block truncate font-extrabold">{hero.title}</span>
                  <span className="block truncate text-sm text-muted">{communeName(hero.commune)}</span>
                </span>
                <span className="shrink-0 rounded-full bg-brand-700 px-4 py-2 font-extrabold text-white">{formatEuros(hero.dayPrice)} / jour</span>
              </span>
            </Link>
          ) : (
            <div className="mx-auto hidden w-56 overflow-hidden rounded-[2rem] border-8 border-ink/80 bg-white lg:block">
              <Image
                src="/landing/reservation-mobile.webp"
                alt="Une réservation sur Zouti : statut confirmé, code de remise à 4 chiffres à montrer au propriétaire"
                width={390}
                height={820}
                priority
              />
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#eef6f1]" aria-labelledby="annonces">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="annonces" data-reveal="left" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Dernières annonces</h2>
            <Link href="/recherche" className="text-sm font-bold text-brand-700 underline underline-offset-4 hover:no-underline sm:text-base">Tout voir</Link>
          </div>
          {latest.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {latest.map((l, i) => (
                <div key={l.id} data-reveal="" style={{ "--d": `${(i % 4) * 90}ms` } as React.CSSProperties} className="flex">
                  <ListingCard listing={l} priority={i < 4} />
                </div>
              ))}
              <Link
                href="/annonces/nouvelle"
                data-reveal="pop"
                style={{ "--d": "300ms" } as React.CSSProperties}
                className="z-lift flex min-h-56 flex-col justify-center gap-3 rounded-card border-2 border-dashed border-brand-200 p-5 text-brand-700 hover:bg-white/60 sm:p-7"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand-700 text-white"><Plus className="size-6" aria-hidden /></span>
                <span className="text-xl leading-tight font-black tracking-[-0.02em] sm:text-2xl">Votre annonce ici</span>
                <span className="text-sm text-muted">Publiez gratuitement votre matériel en 2 minutes.</span>
              </Link>
            </div>
          ) : (
            <EmptyState icon={<Toolbox />} title="Aucune annonce pour l'instant" action={{ href: "/annonces/nouvelle", label: "Publier la première annonce" }}>
              Zouti démarre : proposez votre matériel et lancez l&apos;entraide dans votre quartier.
            </EmptyState>
          )}
          <h2 className="sr-only">Parcourir par catégorie</h2>
          <ul className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.filter((c) => c.slug !== "autre").map((c, i) => (
              <li key={c.slug} data-reveal="pop" style={{ "--d": `${i * 40}ms` } as React.CSSProperties}>
                <Link
                  href={`/location-outils/${c.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50"
                >
                  <CategoryIcon slug={c.slug} className="size-4 text-brand-700" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-700 text-white" aria-labelledby="comment">
        <span aria-hidden className="z-drift pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-brand-500/25 blur-3xl" />
        <span aria-hidden className="z-drift pointer-events-none absolute -right-20 -bottom-28 size-96 rounded-full bg-sun-400/15 blur-3xl [animation-delay:-6s]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div>
            <h2 id="comment" data-reveal="left" className="text-4xl leading-[0.95] font-black tracking-[-0.045em] sm:text-6xl">
              Louer, c&apos;est simple comme <span className="text-sun-400">un message.</span>
            </h2>
            <ol className="mt-8 space-y-5">
              {steps.map((st, i) => (
                <li key={st.title} data-reveal="left" style={{ "--d": `${150 + i * 150}ms` } as React.CSSProperties} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-black text-brand-200" aria-hidden>{i + 1}</span>
                  <span>
                    <span className="block text-lg font-extrabold">{st.title}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-white/80">{st.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div data-reveal="right" className="mx-auto w-full max-w-md rounded-[32px] bg-white p-4 text-ink shadow-2xl sm:p-5" aria-label="Exemple de conversation sur Zouti">
            <div className="flex items-center gap-3 border-b border-line px-1 pb-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 font-black text-brand-700" aria-hidden>ML</span>
              <span className="min-w-0">
                <span className="block font-extrabold">Marie-Laure · propriétaire</span>
                <span className="block truncate text-xs text-muted">Débroussailleuse thermique · 25 € / jour</span>
              </span>
            </div>
            <div className="space-y-3 px-1 pt-4 text-[15px]">
              <p data-reveal="pop" style={{ "--d": "200ms" } as React.CSSProperties} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-white">
                Bonjour ! Elle est dispo samedi ? Le harnais est fourni ?
              </p>
              <p data-reveal="pop" style={{ "--d": "650ms" } as React.CSSProperties} className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-sand px-4 py-2.5">
                Oui, avec le harnais et un bidon de mélange. Faites la demande pour samedi.
              </p>
              <div data-reveal="pop" style={{ "--d": "1100ms" } as React.CSSProperties} className="rounded-2xl border border-line px-4 py-3">
                <p className="flex items-center gap-2 text-sm font-bold"><CalendarDays className="size-4 text-brand-600" aria-hidden /> Demande envoyée · samedi</p>
                <p className="mt-0.5 text-xs text-muted">Total 25 € · réponse sous 48 h · annulation gratuite jusqu&apos;à la veille</p>
              </div>
              <div data-reveal="pop" style={{ "--d": "1550ms" } as React.CSSProperties} className="rounded-2xl bg-brand-50 px-4 py-3">
                <p className="flex items-center gap-2 text-sm font-bold text-brand-700"><Check className="size-4" aria-hidden /> Acceptée ! Votre code de remise</p>
                <p className="mt-1 text-3xl font-black tracking-[0.3em] text-brand-700">7415</p>
              </div>
              <p data-reveal="pop" style={{ "--d": "2000ms" } as React.CSSProperties} className="flex items-center gap-2 rounded-2xl border border-line px-4 py-2.5 text-sm">
                <Camera className="size-4 text-brand-600" aria-hidden /> Remise : 4 photos datées · location démarrée
              </p>
              <p data-reveal="pop" style={{ "--d": "2400ms" } as React.CSSProperties} className="z-dots w-fit rounded-2xl rounded-bl-md bg-sand px-4 py-3 text-lg leading-none text-muted" aria-hidden>
                <span>●</span> <span>●</span> <span>●</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20" aria-labelledby="comparatif">
        <h2 id="comparatif" data-reveal="left" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Louer du matériel, ça devrait être simple</h2>
        <p data-reveal="" style={{ "--d": "100ms" } as React.CSSProperties} className="mt-3 max-w-2xl text-base text-muted sm:text-lg">
          Sur beaucoup de plateformes, il faut sortir sa carte avant même de poser une question. Sur Zouti, non.
        </p>
        <div className="mt-8 overflow-hidden rounded-[28px] border border-line bg-white">
          <div className="hidden grid-cols-[1fr_1.2fr_1.3fr] border-b border-line text-sm font-bold sm:grid">
            <span className="px-6 py-4 text-muted"> </span>
            <span className="px-6 py-4 text-muted">Souvent ailleurs</span>
            <span className="flex items-center gap-2 bg-brand-700 px-6 py-4 text-white">Sur Zouti</span>
          </div>
          {comparison.map((row, i) => (
            <div
              key={row.label}
              data-reveal=""
              style={{ "--d": `${i * 90}ms` } as React.CSSProperties}
              className="grid gap-2 border-b border-line px-5 py-5 last:border-b-0 sm:grid-cols-[1fr_1.2fr_1.3fr] sm:gap-0 sm:p-0"
            >
              <span className="font-extrabold sm:px-6 sm:py-5">{row.label}</span>
              <span className="flex gap-2 text-[15px] text-muted sm:px-6 sm:py-5">
                <X className="mt-0.5 size-4 shrink-0 text-sun-600" aria-hidden />
                <span><span className="sr-only">Souvent ailleurs : </span>{row.elsewhere}</span>
              </span>
              <span className="flex gap-2 text-[15px] font-semibold text-brand-700 sm:bg-brand-50 sm:px-6 sm:py-5">
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span><span className="sr-only">Sur Zouti : </span>{row.zouti}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#eef6f1]" aria-labelledby="tarifs-titre" id="tarifs">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h2 id="tarifs-titre" data-reveal="left" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Combien ça coûte</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5">
            <div data-reveal="" className="z-lift rounded-[28px] bg-white p-7 sm:p-9">
              <h3 className="text-sm font-bold text-muted">Pour louer ou proposer</h3>
              <p className="mt-3 text-6xl leading-none font-black tracking-[-0.05em] text-brand-700 sm:text-7xl">0 €</p>
              <ul className="mt-5 space-y-2 text-[15px]">
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Annonces gratuites, sans limite</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Messagerie gratuite avant toute demande</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Règlement en main propre : aucune commission</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Contrat et état des lieux en photos inclus</li>
              </ul>
            </div>
            <div data-reveal="" style={{ "--d": "150ms" } as React.CSSProperties} className="z-lift rounded-[28px] bg-white p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-muted">Paiement par carte (au choix du propriétaire)</h3>
                {!stripeEnabled() && <span className="rounded-full bg-sun-100 px-3 py-1 text-xs font-bold text-sun-600">Bientôt</span>}
              </div>
              <p className="mt-3 text-6xl leading-none font-black tracking-[-0.05em] text-brand-700 sm:text-7xl">{fee} %</p>
              <p className="mt-3 text-[15px] text-muted">
                de frais de service, payés par le locataire, sans frais fixes. Débit seulement si le propriétaire accepte, remboursement
                intégral si l&apos;annulation est faite à temps.
              </p>
              <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5 text-sm">
                <div>
                  <dt className="text-muted">En main propre</dt>
                  <dd className="mt-1 text-lg font-extrabold">25,00 €</dd>
                </div>
                <div>
                  <dt className="text-muted">Par carte</dt>
                  <dd className="mt-1 text-lg font-extrabold">{(25 * (1 + fee / 100)).toFixed(2).replace(".", ",")} €</dd>
                </div>
                <div>
                  <dt className="text-muted">Reçu par le propriétaire</dt>
                  <dd className="mt-1 text-lg font-extrabold">25,00 €</dd>
                </div>
              </dl>
              {!stripeEnabled() && <p className="mt-4 text-xs text-muted">Aujourd&apos;hui, tout se règle en main propre. Exemple : débroussailleuse à 25 € le week-end.</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div data-reveal="pop" className="flex flex-col items-start justify-between gap-8 rounded-[28px] bg-brand-700 p-7 text-white sm:p-12 lg:flex-row lg:items-center lg:p-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl leading-[0.95] font-black tracking-[-0.045em] sm:text-5xl">Votre matériel dort au fond du carbet&nbsp;?</h2>
            <p className="mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
              Une débroussailleuse louée 25 € trois week-ends par mois, c&apos;est 75 € pour vous, sans commission. Vous acceptez qui vous
              voulez, quand vous voulez.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><CircleCheck className="size-4" aria-hidden /> Annonce gratuite</li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><Camera className="size-4" aria-hidden /> Photos datées</li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><FileText className="size-4" aria-hidden /> Contrat en ligne</li>
            </ul>
          </div>
          <Link href="/annonces/nouvelle" className="btn-sun z-pulse shrink-0 px-7 py-4 text-base font-extrabold">Proposer un outil gratuitement</Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-6" aria-labelledby="questions">
        <h2 id="questions" data-reveal="left" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Vos questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {getFaq().map((item) => (
            <details key={item.q} data-reveal="" className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-bold sm:text-lg [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 text-brand-600 transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="pb-4 text-[15px] leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-sm">
          <Link href="/faq" className="font-bold text-brand-700 underline underline-offset-4 hover:no-underline">Toutes les questions</Link>
        </p>
      </section>
    </>
  );
}
