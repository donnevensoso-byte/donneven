import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/categories";
import { APP_NAME, SUPPORT_EMAIL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-brume bg-papier text-graphite">
      <div className="container-app grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="text-sm text-graphite">
            La plateforme de services à domicile de la Guyane. Prestataires vérifiés, prix transparents, paiement versé uniquement après validation.
          </p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm text-graphite hover:text-vert-texte">{SUPPORT_EMAIL}</a>
        </div>
        <div>
          <h3 className="mb-3 text-base font-semibold text-carbon">Services</h3>
          <ul className="space-y-1.5 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}><Link href={`/services/${c.id}`} className="hover:text-vert-texte">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-base font-semibold text-carbon">{APP_NAME}</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/garanties" className="hover:text-vert-texte">Nos garanties</Link></li>
            <li><Link href="/pass-serenite" className="hover:text-vert-texte">Pass Sérénité</Link></li>
            <li><Link href="/devenir-prestataire" className="hover:text-vert-texte">Devenir prestataire</Link></li>
            <li><Link href="/aide" className="hover:text-vert-texte">Aide et questions fréquentes</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-base font-semibold text-carbon">Informations légales</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/cgu" className="hover:text-vert-texte">Conditions générales</Link></li>
            <li><Link href="/cgu#donnees" className="hover:text-vert-texte">Données personnelles</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brume">
        <p className="container-app py-5 text-sm text-fumee">© {new Date().getFullYear()} {APP_NAME}. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
