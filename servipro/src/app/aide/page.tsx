import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Aide" };

const FAQ: [string, string][] = [
  [`Combien coûte ${APP_NAME} ?`, "Publier une demande est gratuit. Si vous réservez, vous payez le prix du prestataire plus 8 % de frais de service (2 € minimum, 25 € maximum), offerts avec le Pass Sérénité."],
  ["Quand suis-je débité ?", "Au moment où vous acceptez une offre. L'argent est conservé en séquestre et versé au prestataire après votre validation."],
  ["Comment fonctionne le crédit d'impôt ?", "Pour les services à la personne (ménage, jardinage, petit bricolage, garde d'enfants, soutien scolaire, aide aux seniors, assistance informatique) réalisés par un prestataire déclaré SAP, 50 % des sommes versées sont déductibles de vos impôts ou remboursées si vous n'êtes pas imposable. La plateforme affiche le coût réel après crédit d'impôt ; le prestataire déclaré vous remet l'attestation fiscale annuelle."],
  ["Et si le prestataire ne vient pas ?", "Signalez-le depuis la réservation : le paiement est gelé et, une fois l'absence confirmée, vous êtes remboursé à 100 %, frais compris. Votre demande peut être remise en ligne immédiatement."],
  ["J'habite sur le fleuve ou dans une commune isolée", "Vous pouvez publier une demande à Maripasoula, Grand-Santi, Papaïchton, Saül, Camopi ou Ouanary : elle est envoyée aux prestataires qui y habitent ou qui s'y rendent. Le déplacement éventuel (pirogue, avion) est indiqué dans l'offre."],
  ["Je parle portugais, sranan tongo, créole…", "Les prestataires indiquent les langues qu'ils parlent et vous pouvez filtrer par langue dans l'annuaire."],
  ["Puis-je installer l'application ?", `Oui : depuis votre navigateur, choisissez « Ajouter à l'écran d'accueil ». ${APP_NAME} s'ouvre alors comme une application.`],
];

export default function HelpPage() {
  return (
    <div className="container-app max-w-3xl py-10">
      <h1 className="heading text-4xl">Aide</h1>
      <div className="mt-6 space-y-2">
        {FAQ.map(([q, a]) => (
          <details key={q} className="card depliant p-4">
            <summary className="flex cursor-pointer items-center justify-between gap-3 font-semibold">{q}<ChevronRight className="chevron h-5 w-5 shrink-0 text-graphite" aria-hidden /></summary>
            <p className="mt-2 text-sm text-ardoise">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-sm text-graphite">Une autre question ? Écrivez-nous : <a href={`mailto:${SUPPORT_EMAIL}`} className="text-vert-texte underline">{SUPPORT_EMAIL}</a></p>
    </div>
  );
}
