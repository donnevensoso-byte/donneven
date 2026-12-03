import Link from "next/link";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/config";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-sand pb-24 md:pb-0 print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted">
            La location d&apos;outils entre voisins, de Saint-Laurent à Saint-Georges. Fait en Guyane.
          </p>
          <p className="mt-3 text-sm font-semibold text-brand-700">
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">{CONTACT_EMAIL}</a>
          </p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-brand-700 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            Suivez-nous sur Instagram
            <span className="sr-only"> : @{INSTAGRAM_HANDLE} (nouvel onglet)</span>
          </a>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">Découvrir</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/comment-ca-marche" className="hover:text-ink">Comment ça marche</Link></li>
            <li><Link href="/recherche" className="hover:text-ink">Toutes les annonces</Link></li>
            <li><Link href="/location-outils" className="hover:text-ink">Par commune</Link></li>
            <li><Link href="/annonces/nouvelle" className="hover:text-ink">Proposer un outil</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">Aide</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/faq" className="hover:text-ink">Questions fréquentes</Link></li>
            <li><Link href="/confiance" className="hover:text-ink">Confiance & sécurité</Link></li>
            <li><Link href="/contrat-de-location" className="hover:text-ink">Contrat de location</Link></li>
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-ink">Nous contacter</a></li>
            <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Instagram @{INSTAGRAM_HANDLE}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">Légal</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link href="/cgu" className="hover:text-ink">Conditions d&apos;utilisation</Link></li>
            <li><Link href="/confidentialite" className="hover:text-ink">Confidentialité</Link></li>
            <li><Link href="/mentions-legales" className="hover:text-ink">Mentions légales</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
