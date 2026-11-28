import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, ToFill } from "@/components/content-page";
import { CONTACT_EMAIL, REQUEST_TTL_HOURS } from "@/lib/config";
import { legalIdentity } from "@/lib/legal";

export const metadata: Metadata = { title: "Conditions générales d'utilisation" };

export default function TermsPage() {
  const id = legalIdentity();
  return (
    <ContentPage title="Conditions générales d'utilisation" updated="27 novembre 2026">
      <p>
        Les présentes conditions encadrent l&apos;utilisation du service Zouti (le « Service »), édité par {id.publisher ?? <ToFill>Prénom Nom EI</ToFill>}{" "}
        (voir les <Link href="/mentions-legales">mentions légales</Link>). En créant un compte, vous les acceptez.
      </p>

      <h2>1. Objet du Service</h2>
      <p>
        Zouti est une plateforme de mise en relation entre particuliers et professionnels de Guyane, permettant à des membres (« Propriétaires ») de
        proposer à la location du matériel leur appartenant, et à d&apos;autres membres (« Locataires ») de le louer. Zouti n&apos;est ni propriétaire,
        ni loueur, ni dépositaire du matériel : le contrat de location est conclu directement entre le Propriétaire et le Locataire.
      </p>
      <p>
        Chaque annonce indique si elle est proposée par un particulier ou par un professionnel. Lorsque le Propriétaire est un particulier, le
        Locataire ne bénéficie pas des droits issus du droit de la consommation, qui ne s&apos;appliquent qu&apos;aux contrats conclus avec un
        professionnel.
      </p>

      <h2>2. Inscription</h2>
      <ul>
        <li>L&apos;inscription est gratuite et réservée aux personnes physiques majeures.</li>
        <li>
          Un membre qui propose du matériel dans le cadre de son activité professionnelle (entreprise de location, artisan, commerçant…) doit le
          déclarer dans son profil en indiquant le nom de son entreprise et son numéro SIRET. Ses annonces et son profil portent alors un badge
          « Pro ». Se présenter comme particulier en louant à titre professionnel est interdit et peut entraîner la suspension du compte.
        </li>
        <li>Vous vous engagez à fournir des informations exactes et à garder votre mot de passe confidentiel.</li>
        <li>Un seul compte par personne. Zouti peut suspendre un compte en cas de manquement aux présentes conditions.</li>
      </ul>

      <h2>3. Annonces</h2>
      <ul>
        <li>Le Propriétaire garantit être propriétaire du matériel proposé, qu&apos;il est en bon état de fonctionnement, conforme aux normes de sécurité et décrit fidèlement (photos réelles, état, accessoires).</li>
        <li>Sont interdits : armes et munitions, produits dangereux ou réglementés, matériel volé ou contrefait, véhicules terrestres à moteur soumis à obligation d&apos;assurance, et tout bien dont la location est illicite.</li>
        <li>
          Classement des annonces : par défaut (« Recommandées »), les annonces des Propriétaires qui répondent à leurs demandes passent devant
          celles des Propriétaires qui les laissent expirer, d&apos;après leurs 10 dernières demandes (un nouveau membre part avec un bon niveau) ; à
          réactivité égale, les plus récentes d&apos;abord. L&apos;utilisateur peut aussi trier par date, prix ou distance. Aucun Propriétaire ne paie
          pour améliorer son classement.
        </li>
      </ul>

      <h2>4. Réservation</h2>
      <ul>
        <li>Le Locataire envoie une demande pour des dates données ; le prix total est affiché avant l&apos;envoi.</li>
        <li>Le Propriétaire dispose de {REQUEST_TTL_HOURS} heures pour accepter ou refuser ; sans réponse, la demande expire.</li>
        <li>L&apos;acceptation forme le contrat de location entre les membres. Le Locataire accepte le <Link href="/contrat-de-location">contrat de location</Link> en envoyant sa demande, le Propriétaire en l&apos;acceptant : chaque acceptation en ligne est enregistrée avec sa date et son heure. Les photos datées prises à la remise et au retour constituent l&apos;état des lieux.</li>
        <li>Le Locataire peut annuler sans frais jusqu&apos;à la veille du début de la location. Le Propriétaire peut annuler tant que le matériel n&apos;a pas été remis.</li>
      </ul>

      <h2>5. Prix, paiement et caution</h2>
      <ul>
        <li>Le Propriétaire fixe librement le prix et le montant de la caution.</li>
        <li>Paiement en main propre : la location et la caution sont réglées directement entre les membres lors de la remise ; Zouti ne perçoit aucune somme ni commission.</li>
        <li>Paiement en ligne (lorsqu&apos;il est proposé) : le Locataire paie par carte via le prestataire de paiement Stripe ; des frais de service, affichés avant la demande, rémunèrent Zouti. Le montant de la location est reversé au Propriétaire après la remise du matériel, confirmée par le code du Locataire. En cas d&apos;annulation conforme à l&apos;article 4, le paiement est intégralement remboursé.</li>
      </ul>

      <h2>6. Responsabilités</h2>
      <ul>
        <li>Le Locataire utilise le matériel conformément à sa destination et aux consignes reçues, avec les équipements de protection adaptés, et le restitue en bon état. Il est responsable de sa perte, de son vol ou de sa détérioration pendant la location.</li>
        <li>Le Propriétaire est responsable de la conformité et de la sécurité du matériel remis.</li>
        <li>
          Le Propriétaire professionnel respecte les obligations qui s&apos;imposent à lui envers ses clients, notamment l&apos;information sur les prix
          et les conditions de la location, la remise d&apos;une facture, les garanties légales et l&apos;ensemble des règles du droit de la
          consommation. Il en reste seul responsable : Zouti n&apos;intervient pas dans la relation commerciale.
        </li>
        <li>Zouti, simple intermédiaire, n&apos;est pas partie au contrat de location et ne garantit ni le matériel, ni la solvabilité ou le comportement des membres. Zouti met en œuvre des moyens raisonnables pour assurer la disponibilité du Service.</li>
        <li>Les membres sont invités à vérifier leur couverture d&apos;assurance (responsabilité civile, biens loués).</li>
      </ul>

      <h2>7. Avis</h2>
      <p>
        Après chaque location terminée, chaque membre peut publier un avis sur l&apos;autre dans un délai de 30 jours. Seuls les membres ayant
        effectivement réalisé la location peuvent laisser un avis. Les avis ne sont pas rémunérés ; ils sont publiés sans modération préalable et
        affichés du plus récent au plus ancien. Un avis illicite ou diffamatoire peut être signalé et retiré.
      </p>

      <h2>8. Modération et signalements</h2>
      <p>
        Tout contenu ou comportement illicite ou contraire aux présentes conditions peut être signalé via le bouton « Signaler » ou à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Zouti peut retirer une annonce, masquer un contenu ou suspendre un compte ; le membre
        concerné en est informé avec les motifs de la décision et peut la contester à la même adresse.
      </p>

      <h2>9. Obligations fiscales et sociales</h2>
      <p>
        Les revenus tirés de la location de biens sur Zouti peuvent être imposables et, au-delà de certains seuils, soumis à cotisations
        sociales. Il appartient à chaque Propriétaire de déclarer ses revenus. Conformément à l&apos;article 242 bis du code général des impôts,
        Zouti informe ses membres de leurs obligations et transmet, le cas échéant, à l&apos;administration fiscale les informations requises les
        concernant. Plus d&apos;informations sur <a href="https://www.impots.gouv.fr" target="_blank" rel="noreferrer">impots.gouv.fr</a> et{" "}
        <a href="https://www.urssaf.fr" target="_blank" rel="noreferrer">urssaf.fr</a>.
      </p>

      <h2>10. Données personnelles</h2>
      <p>
        Le traitement de vos données est décrit dans notre <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>11. Durée, résiliation et modification</h2>
      <p>
        Vous pouvez supprimer votre compte à tout moment depuis « Mon compte ». Zouti peut modifier les présentes conditions ; les membres
        sont informés de toute modification substantielle avant son entrée en vigueur.
      </p>

      <h2>12. Droit applicable et litiges</h2>
      <p>
        Les présentes conditions sont soumises au droit français. En cas de litige avec Zouti, contactez-nous d&apos;abord à{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Le consommateur peut recourir gratuitement au médiateur de la consommation{" "}
        {id.mediator ?? <ToFill>nom et site du médiateur</ToFill>}. Les litiges entre membres relèvent de leur seule relation contractuelle.
      </p>
    </ContentPage>
  );
}
