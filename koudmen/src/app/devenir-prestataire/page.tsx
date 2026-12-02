import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Check, CalendarClock, HandCoins, MapPinned, ShieldCheck, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { RevenueSimulator } from "@/components/RevenueSimulator";

export const metadata: Metadata = { title: "Devenir prestataire" };

const POINTS = [
  { Icon: HandCoins, t: "12 % de commission, pas plus", d: "Prélevés sur la main-d'œuvre uniquement. Vos déplacements et vos fournitures vous reviennent à 100 %." },
  { Icon: ShieldCheck, t: "Tarif plancher", d: "Impossible de proposer moins que le minimum de la catégorie : fini les offres à 12 € pour deux heures de travail." },
  { Icon: Wallet, t: "Paiement garanti", d: "Le client paie avant la mission. Vous êtes payé à sa validation, ou automatiquement 72 h après si rien n'est signalé." },
  { Icon: MapPinned, t: "Votre zone, vos règles", d: "Rayon en kilomètres de route, communes du fleuve ou de l'Est à la carte, jours de disponibilité." },
  { Icon: CalendarClock, t: "Dédommagé si le client annule tard", d: "Moins de 24 h avant : 30 % de la main-d'œuvre vous sont versés." },
  { Icon: BadgeCheck, t: "Avis justes", d: "Double aveugle et réponse possible : un client ne peut pas vous noter en représailles, et inversement." },
];

export default async function BecomeProviderPage() {
  const user = await getCurrentUser();
  const cta = user ? "/compte/prestataire" : "/inscription?role=prestataire";
  return (
    <div className="container-app py-10">
      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="chip bg-brand-100 text-brand-800">Auto-entrepreneurs, étudiants, retraités, artisans</p>
          <h1 className="heading mt-3 text-4xl sm:text-5xl">Gagnez plus en rendant service en Guyane</h1>
          <p className="mt-3 text-lg text-slate-600">Des missions près de chez vous, payées correctement, sans démarchage. Inscription gratuite.</p>
          <Link href={cta} className="btn-primary mt-6 px-6 py-3">Proposer mes services</Link>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {POINTS.map(({ Icon, t, d }) => (
              <div key={t}>
                <Icon className="h-6 w-6 text-brand-600" />
                <h2 className="mt-2 font-semibold">{t}</h2>
                <p className="text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
        <RevenueSimulator />
      </div>
      <section className="mt-12 rounded-3xl bg-white p-6 sm:p-8">
        <h2 className="heading text-2xl">Ce qu&apos;il vous faut</h2>
        <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
          <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />Une pièce d&apos;identité ou un titre de séjour autorisant à travailler</li>
          <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />Un statut : micro-entreprise (SIRET), société, ou CESU pour la garde d&apos;enfants</li>
          <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />Un IBAN pour recevoir vos paiements</li>
          <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />Facultatif : déclaration SAP pour offrir 50 % de crédit d&apos;impôt à vos clients</li>
        </ul>
      </section>
    </div>
  );
}
