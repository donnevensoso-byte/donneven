import type { Metadata } from "next";
import Link from "next/link";
import { Crown } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { hasSerenity } from "@/lib/bookings";
import { formatShort } from "@/lib/dates";
import { cancelSerenity } from "@/app/actions/profile";
import { Avatar } from "@/components/Avatar";
import { VerificationList } from "@/components/Badges";
import { ProfileForm, VerificationForm } from "@/components/forms/ProfileForms";

export const metadata: Metadata = { title: "Mon compte" };

const STATUS: Record<string, string> = { NONE: "à fournir", PENDING: "en cours de vérification", VERIFIED: "vérifié", REJECTED: "refusé, à renvoyer" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ bienvenue?: string }> }) {
  const { bienvenue } = await searchParams;
  const user = await requireUser("/compte");
  const serenity = hasSerenity(user);
  return (
    <div className="container-app grid max-w-5xl gap-8 py-8 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        {bienvenue && <p className="rounded-2xl bg-brand-600 p-4 text-white">Bienvenue {user.firstName}. Complétez votre profil, puis publiez votre première demande.</p>}
        <div className="flex items-center gap-4">
          <Avatar user={user} size={64} />
          <div className="min-w-0">
            <h1 className="heading text-3xl">{user.firstName} {user.lastName}</h1>
            <p className="text-sm text-slate-500 [overflow-wrap:anywhere]">{user.email} · membre depuis {formatShort(user.createdAt)}</p>
          </div>
        </div>
        <section className="card p-5">
          <h2 className="heading mb-4 text-xl">Informations</h2>
          <ProfileForm user={user} />
        </section>
      </div>
      <aside className="space-y-4">
        <div className={`rounded-2xl p-5 ${serenity ? "bg-marine text-white" : "bg-white card"}`}>
          <p className="flex items-center gap-2 font-semibold"><Crown className="h-5 w-5" />Pass Sérénité</p>
          {serenity ? (
            <>
              <p className="mt-1 text-sm">Actif jusqu&apos;au {formatShort(user.serenityUntil!)} : frais de service offerts.</p>
              <form action={cancelSerenity}><button className="mt-2 text-xs text-brand-200 underline">Résilier</button></form>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-slate-600">0 € de frais de service et missions récurrentes automatiques.</p>
              <Link href="/pass-serenite" className="btn-accent mt-3 w-full">Découvrir</Link>
            </>
          )}
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Vérifications</h2>
          <div className="mt-3"><VerificationList user={user} /></div>
          <ul className="mt-3 space-y-0.5 text-xs text-slate-500">
            <li>Identité : {STATUS[user.idStatus]}</li>
            <li>Adresse : {STATUS[user.addressStatus]}</li>
            <li>Compte bancaire : {STATUS[user.bankStatus]}{user.ibanLast4 ? ` (•••• ${user.ibanLast4})` : ""}</li>
          </ul>
          <div className="mt-4 border-t border-slate-100 pt-4"><VerificationForm /></div>
        </div>
        <div className="card p-5 text-sm">
          <h2 className="font-semibold">Raccourcis</h2>
          <ul className="mt-2 space-y-1.5">
            <li><Link href="/compte/demandes" className="text-brand-700 hover:underline">Mes demandes et réservations</Link></li>
            <li><Link href="/compte/favoris" className="text-brand-700 hover:underline">Mes prestataires favoris</Link></li>
            <li><Link href="/compte/notifications" className="text-brand-700 hover:underline">Notifications</Link></li>
            <li><Link href="/compte/prestataire" className="text-brand-700 hover:underline">{user.isProvider ? "Mes services et tarifs" : "Proposer mes services"}</Link></li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
