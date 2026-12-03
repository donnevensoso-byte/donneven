import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, CalendarDays, Camera, Check, CircleCheck, Clock, FileText, Handshake, KeyRound, MessageCircle, Plus, Toolbox } from "lucide-react";
import { CommuneOptions } from "@/components/commune-select";
import { ListingCard } from "@/components/listing-card";
import { EmptyState, imageUrl } from "@/components/ui";
import { communeName } from "@/lib/guyane";
import { formatEuros } from "@/lib/money";
import { serviceFeePercent, stripeEnabled } from "@/lib/config";
import { CATEGORIES } from "@/lib/guyane";
import { countActiveListings, searchListings } from "@/lib/services/listings";
import { CategoryIcon } from "@/components/category-icon";

export const dynamic = "force-dynamic";

// Page construite sur l'angle retenu (replica/launch/landing.md) : question gratuite,
// aucune commission en main propre. Pas de faux chiffres ni de faux témoignages.

const problems = [
  {
    title: "Payer avant même de pouvoir poser une question",
    text: "Sur beaucoup de plateformes, il faut sortir sa carte pour demander si la débroussailleuse a son harnais. Et sur une location à 10 €, les frais peuvent dépasser 4 €.",
  },
  {
    title: "Annuler sans savoir ce qu'on récupère",
    text: "Des règles d'annulation enfouies dans l'aide, des remboursements qui traînent : on finit par ne plus oser réserver.",
  },
];

const steps = [
  { icon: <MessageCircle />, title: "Posez votre question", text: "Écrivez au propriétaire gratuitement, sans carte bancaire : état, accessoires, lieu de retrait." },
  { icon: <CalendarDays />, title: "Demandez vos dates", text: "Il a 48 h pour répondre. S'il refuse ou ne répond pas, Zouti vous montre d'autres annonces libres." },
  { icon: <Handshake />, title: "Récupérez, photographiez, rendez", text: "Le jour J, vous donnez votre code de remise, vous prenez l'état des lieux en photos, puis vous rendez le matériel." },
];

const features = [
  { icon: <MessageCircle />, title: "Question gratuite", text: "La messagerie est ouverte avant toute demande. Personne ne paie pour parler." },
  { icon: "0 %", title: "Aucune commission en main propre", text: "Vous réglez le propriétaire sur place, en espèces, par virement ou Wero. Zouti ne prend rien." },
  { icon: <Camera />, title: "État des lieux en photos", text: "Photos datées des deux côtés, à la remise et au retour, reprises dans le contrat. En cas de désaccord, elles font foi." },
  { icon: <Clock />, title: "Un propriétaire qui répond", text: "Rappel au propriétaire avant l'expiration, délai de réponse affiché, et un plan B si c'est non." },
  { icon: <CalendarCheck />, title: "Annulation claire", text: "Gratuite jusqu'à la veille, avec la date exacte affichée avant que vous envoyiez la demande." },
  { icon: <KeyRound />, title: "Code de remise", text: "Le propriétaire saisit votre code quand il vous confie le matériel : la location démarre à ce moment-là, pas avant." },
];

const faq = [
  {
    q: "Et si le matériel revient abîmé ?",
    a: "Vous faites l'état des lieux en photos ensemble à la remise et au retour, la caution est convenue à l'avance, et le contrat de location est accepté en ligne par vous deux. Si vous ne vous entendez pas, signalez le problème depuis la réservation : l'équipe Zouti s'appuie sur les photos, le contrat et la conversation. Zouti n'est pas une assurance : vérifiez aussi votre responsabilité civile.",
  },
  {
    q: "Dois-je payer en ligne ?",
    a: "Non. Par défaut, tout se règle en main propre, sans frais. Quand un propriétaire active le paiement par carte, vous posez une empreinte bancaire avec la demande et vous n'êtes débité que s'il accepte.",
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
    a: "En main propre, directement de la main du locataire. En paiement par carte, la location est virée sur votre compte bancaire dès que vous confirmez la remise avec le code du locataire.",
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
            <p className="inline-flex rounded-full bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700 sm:text-sm">
              Location entre voisins · partout en Guyane
            </p>
            <h1 className="mt-5 max-w-2xl text-[44px] leading-[0.92] sm:text-7xl lg:text-[84px]">Louez le matériel de vos voisins.</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-xl">
              Débroussailleuse, karcher, groupe électrogène, kayak… Écrivez gratuitement au propriétaire, réglez en main propre :
              zéro commission.
            </p>
            <form
              action="/recherche"
              className="mt-7 grid max-w-2xl gap-2 rounded-3xl border border-line bg-white p-2 sm:grid-cols-[1fr_190px_auto] sm:rounded-full"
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
            <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-sm text-muted">
              <li>
                <strong className="mr-1 text-xl font-black text-brand-700">{total}</strong>
                {total > 1 ? "annonces en ligne" : "annonce en ligne"}
              </li>
              <li><strong className="mr-1 text-xl font-black text-brand-700">22</strong>communes</li>
              <li><strong className="mr-1 text-xl font-black text-brand-700">0 %</strong>de commission en main propre</li>
            </ul>
          </div>
          {hero ? (
            <Link href={`/annonces/${hero.id}`} className="group relative hidden overflow-hidden rounded-[28px] lg:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(hero.coverImageId!)} alt={hero.title} className="h-[480px] w-full object-cover" />
              <span className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4">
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
            <h2 id="annonces" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Dernières annonces</h2>
            <Link href="/recherche" className="text-sm font-bold text-brand-700 underline underline-offset-4 hover:no-underline sm:text-base">Tout voir</Link>
          </div>
          {latest.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {latest.map((l, i) => (
                <ListingCard key={l.id} listing={l} priority={i < 4} />
              ))}
              <Link
                href="/annonces/nouvelle"
                className="flex min-h-56 flex-col justify-center gap-3 rounded-card border-2 border-dashed border-brand-200 p-5 text-brand-700 hover:bg-white/60 sm:p-7"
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
            {CATEGORIES.filter((c) => c.slug !== "autre").map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/location-outils/${c.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold hover:border-brand-200 hover:bg-brand-50"
                >
                  <CategoryIcon slug={c.slug} className="size-4 text-brand-700" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-brand-700 text-white" aria-labelledby="comment">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h2 id="comment" className="max-w-3xl text-4xl leading-[0.95] font-black tracking-[-0.045em] sm:text-6xl">
            Louer, c&apos;est simple comme <span className="text-sun-400">un message.</span>
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-[28px] bg-[#0b5a40] p-6 sm:p-8">
                <span className="text-5xl leading-none font-black tracking-[-0.05em] text-brand-200" aria-hidden>{i + 1}</span>
                <h3 className="mt-4 text-xl font-extrabold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/85">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-14 sm:pt-20" aria-labelledby="probleme">
        <h2 id="probleme" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Louer du matériel, ça devrait être simple</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {problems.map((p) => (
            <div key={p.title} className="rounded-card border border-line bg-white p-6">
              <h3 className="text-lg font-extrabold">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20" aria-labelledby="atouts">
        <h2 id="atouts" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Ce que Zouti fait autrement</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <li key={f.title} className="rounded-card border border-line bg-white p-6">
              <span className="inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-brand-50 px-2 text-lg font-black text-brand-700 [&>svg]:size-5" aria-hidden>
                {f.icon}
              </span>
              <h3 className="mt-4 text-lg font-extrabold">{f.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-[#eef6f1]" aria-labelledby="tarifs-titre" id="tarifs">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <h2 id="tarifs-titre" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Combien ça coûte</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5">
            <div className="rounded-[28px] bg-white p-7 sm:p-9">
              <h3 className="text-sm font-bold text-muted">Pour louer ou proposer</h3>
              <p className="mt-3 text-6xl leading-none font-black tracking-[-0.05em] text-brand-700 sm:text-7xl">0 €</p>
              <ul className="mt-5 space-y-2 text-[15px]">
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Annonces gratuites, sans limite</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Messagerie gratuite avant toute demande</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Règlement en main propre : aucune commission</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-5 text-brand-600" aria-hidden /> Contrat et état des lieux en photos inclus</li>
              </ul>
            </div>
            <div className="rounded-[28px] bg-white p-7 sm:p-9">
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
        <div className="flex flex-col items-start justify-between gap-8 rounded-[28px] bg-brand-700 p-7 text-white sm:p-12 lg:flex-row lg:items-center lg:p-16">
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
          <Link href="/annonces/nouvelle" className="btn-sun shrink-0 px-7 py-4 text-base font-extrabold">Proposer un outil gratuitement</Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-6" aria-labelledby="questions">
        <h2 id="questions" className="text-3xl font-black tracking-[-0.04em] text-brand-700 sm:text-5xl">Vos questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faq.map((item) => (
            <details key={item.q} className="group py-1">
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
