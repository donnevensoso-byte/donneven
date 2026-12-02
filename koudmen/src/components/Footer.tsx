import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/categories";

export function Footer() {
  return (
    <footer className="mt-16 bg-foret-900 text-foret-100">
      <div className="container-app grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo light />
          <p className="text-sm text-foret-200">
            <em>Koudmen</em> : le coup de main, en créole. Des services à domicile de Saint-Laurent à Saint-Georges, payés seulement quand le travail est validé.
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">Services</h3>
          <ul className="space-y-1.5 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}><Link href={`/services/${c.id}`} className="hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">Koudmen</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/garanties" className="hover:text-white">Nos garanties</Link></li>
            <li><Link href="/pass-serenite" className="hover:text-white">Pass Sérénité</Link></li>
            <li><Link href="/devenir-prestataire" className="hover:text-white">Devenir prestataire</Link></li>
            <li><Link href="/aide" className="hover:text-white">Aide et questions fréquentes</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold text-white">Légal</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/cgu" className="hover:text-white">Conditions générales</Link></li>
            <li><Link href="/cgu#donnees" className="hover:text-white">Données personnelles</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-foret-800 py-4 text-center text-xs text-foret-300">© {new Date().getFullYear()} Koudmen · Fait en Guyane 🇬🇫</p>
    </footer>
  );
}
