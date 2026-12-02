import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Conditions générales" };

export default function TermsPage() {
  return (
    <div className="container-app prose max-w-3xl space-y-4 py-10 text-sm text-slate-700">
      <h1 className="heading text-3xl">Conditions générales d&apos;utilisation</h1>
      <p className="rounded-xl bg-amber-50 p-3 text-amber-800">Modèle à faire relire par un avocat avant la mise en ligne.</p>
      <h2 className="heading text-lg">1. Objet</h2>
      <p>{APP_NAME} est une plateforme de mise en relation entre des particuliers (« clients ») et des prestataires indépendants (« prestataires ») pour des services à domicile en Guyane. {APP_NAME} n&apos;est pas l&apos;employeur des prestataires et n&apos;exécute pas les prestations.</p>
      <h2 className="heading text-lg">2. Prix et paiement</h2>
      <p>Le prix est fixé par le prestataire dans son offre. Le client paie en outre des frais de service de 8 % (minimum 2 €, maximum 25 €), sauf Pass Sérénité. Le prestataire supporte une commission de 12 % calculée sur la main-d&apos;œuvre, à l&apos;exclusion des frais de déplacement et des fournitures. Les sommes sont encaissées par notre prestataire de paiement et conservées jusqu&apos;à la validation de la mission par le client, ou 72 heures après la déclaration de fin de mission en l&apos;absence de signalement.</p>
      <h2 className="heading text-lg">3. Annulation</h2>
      <p>Annulation par le client plus de 24 heures avant le début : remboursement intégral, frais de service compris. Moins de 24 heures avant : 30 % de la main-d&apos;œuvre sont versés au prestataire, le solde est remboursé. Annulation par le prestataire ou absence constatée : remboursement intégral.</p>
      <h2 className="heading text-lg">4. Litiges</h2>
      <p>Tout signalement suspend le versement. {APP_NAME} rend une décision dans un délai de 48 heures après examen des éléments fournis par les deux parties. Le client conserve la faculté de saisir un médiateur de la consommation.</p>
      <h2 className="heading text-lg">5. Avis</h2>
      <p>Seules les parties à une mission payée peuvent publier un avis. Les avis sont publiés simultanément lorsque les deux parties ont noté, ou 14 jours après la mission.</p>
      <h2 id="donnees" className="heading text-lg">6. Données personnelles</h2>
      <p>Les pièces justificatives sont conservées de façon confidentielle et supprimées après vérification. Les numéros de téléphone et adresses ne sont jamais publiés ; l&apos;adresse est communiquée au seul prestataire retenu après paiement. Vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression (RGPD).</p>
    </div>
  );
}
