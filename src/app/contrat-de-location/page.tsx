import type { Metadata } from "next";
import { ContentPage } from "@/components/content-page";
import { ContractCommitments } from "@/components/contract-terms";

export const metadata: Metadata = {
  title: "Contrat de location",
  description: "Le contrat de location Zouti : accepté en ligne par le locataire et le propriétaire, avec l'état des lieux en photos datées.",
};

export default function ContractModelPage() {
  return (
    <ContentPage
      title="Le contrat de location"
      intro="Chaque location Zouti est encadrée par un contrat entre le locataire et le propriétaire. Il s'accepte en ligne : rien à imprimer."
    >
      <h2>Comment il se conclut</h2>
      <ul>
        <li>Le <strong>locataire</strong> accepte le contrat en envoyant sa demande de réservation.</li>
        <li>Le <strong>propriétaire</strong> l&apos;accepte en acceptant la demande.</li>
        <li>Chaque acceptation est enregistrée avec la date et l&apos;heure, sur le compte du membre.</li>
        <li>À la remise, le propriétaire saisit le code du locataire, peut noter les accessoires remis, et chacun photographie le matériel : ces photos datées forment l&apos;état des lieux, au départ comme au retour.</li>
      </ul>
      <p>
        Le contrat de chaque réservation reprend le matériel, les dates, le prix, la caution, les acceptations et les photos. Il est consultable
        à tout moment depuis la réservation et peut être enregistré en PDF.
      </p>
      <h2>Les engagements</h2>
      <ContractCommitments />
      <h2>Bon à savoir</h2>
      <p>
        Zouti ne demande ni votre adresse ni le numéro de votre pièce d&apos;identité. Le propriétaire peut vérifier la pièce d&apos;identité du
        locataire en main propre, le jour de la remise.
      </p>
    </ContentPage>
  );
}
