import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/categories";
import { APP_NAME, SUPPORT_EMAIL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-16 bg-marine text-slate-300">
      <div className="container-app grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm text-slate-400">
            La plateforme de services à domicile de la Guyane. Prestataires vérifiés, prix transparents, paiement versé uniquement après validation.
          </p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm text-slate-300 hover:text-white">{SUPPORT_EMAIL}</a>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Services</h3>
          <ul className="space-y-1.5 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}><Link href={`/services/${c.id}`} className="hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">{APP_NAME}</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/garanties" className="hover:text-white">Nos garanties</Link></li>
            <li><Link href="/pass-serenite" className="hover:text-white">Pass Sérénité</Link></li>
            <li><Link href="/devenir-prestataire" className="hover:text-white">Devenir prestataire</Link></li>
            <li><Link href="/aide" className="hover:text-white">Aide et questions fréquentes</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white">Informations légales</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/cgu" className="hover:text-white">Conditions générales</Link></li>
            <li><Link href="/cgu#donnees" className="hover:text-white">Données personnelles</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-app py-4 text-xs text-slate-400">© {new Date().getFullYear()} {APP_NAME}. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
