import type { Metadata } from "next";
import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { hasSerenity } from "@/lib/bookings";
import { formatShort } from "@/lib/dates";
import { euros } from "@/lib/format";
import { SERENITY_MONTHLY_PRICE, clientFee } from "@/lib/pricing";
import { activateSerenity } from "@/app/actions/profile";
import { SubmitButton } from "@/components/SubmitButton";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Pass Sérénité" };

export default async function SerenityPage() {
  const user = await getCurrentUser();
  const active = user ? hasSerenity(user) : false;
  const weeklyCleaning = 3 * 1900; // 3 h de ménage par semaine
  const savedPerMonth = clientFee(weeklyCleaning) * 4.33;
  return (
    <div className="container-app max-w-4xl py-10">
      <div className="rounded-3xl bg-marine p-8 text-white sm:p-12">
        <p className="flex items-center gap-2 font-semibold"><Crown className="h-5 w-5" />Pass Sérénité</p>
        <h1 className="heading mt-2 text-4xl text-white">Zéro frais de service. Zéro charge mentale.</h1>
        <p className="mt-3 max-w-xl">Pour celles et ceux qui font appel à {APP_NAME} régulièrement : ménage chaque semaine, jardin chaque mois, garde des enfants le mercredi.</p>
        <p className="mt-6 font-display text-5xl font-bold">{euros(SERENITY_MONTHLY_PRICE)}<span className="text-lg font-medium">/mois</span></p>
        <p className="text-sm">Sans engagement, résiliable en un clic.</p>
        {active ? (
          <p className="mt-6 inline-block rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white">Actif jusqu&apos;au {formatShort(user!.serenityUntil!)}</p>
        ) : user ? (
          <form action={activateSerenity} className="mt-6">
            <SubmitButton className="btn bg-white px-6 py-3 text-marine hover:bg-brand-50" pendingLabel="Activation…">Activer le Pass (1er mois offert)</SubmitButton>
          </form>
        ) : (
          <Link href="/inscription?suite=/pass-serenite" className="btn mt-6 bg-white px-6 py-3 text-marine hover:bg-brand-50">Créer mon compte</Link>
        )}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["0 € de frais de service", "Sur toutes vos réservations, sans plafond."],
          ["Missions récurrentes automatiques", "Votre prestataire habituel, le même créneau chaque semaine : on planifie et on paie pour vous après chaque validation."],
          ["Support prioritaire", "Une question, un souci ? Réponse en moins de 2 h en journée, par chat ou WhatsApp."],
        ].map(([t, d]) => (
          <div key={t} className="card flex gap-3 p-5">
            <Check className="h-6 w-6 shrink-0 text-brand-600" />
            <div><h2 className="font-semibold">{t}</h2><p className="text-sm text-slate-600">{d}</p></div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        Exemple : 3 h de ménage par semaine, c&apos;est environ <strong>{euros(Math.round(savedPerMonth))}</strong> de frais de service économisés chaque mois.
      </p>
    </div>
  );
}
