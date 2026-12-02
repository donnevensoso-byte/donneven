import type { Metadata } from "next";
import { AUTO_RELEASE_HOURS, DISPUTE_SLA_HOURS, FREE_CANCEL_HOURS, REVIEW_BLIND_DAYS } from "@/lib/rules";
import { CLIENT_FEE_RATE, PROVIDER_COMMISSION_RATE } from "@/lib/pricing";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "Nos garanties" };

const pct = (n: number) => `${Math.round(n * 100)} %`;

const ITEMS: [string, string, string][] = [
  ["Prestataire payé trop tôt, client sans recours", "Paiement en séquestre", `L'argent est bloqué à la réservation et versé au prestataire seulement quand vous validez, ou ${AUTO_RELEASE_HOURS} h après la fin déclarée si vous ne signalez rien. Un signalement gèle immédiatement le paiement.`],
  ["Frais de service perdus en cas d'annulation ou d'absence", "Remboursement intégral", `Annulation plus de ${FREE_CANCEL_HOURS} h avant, annulation par le prestataire ou absence constatée : 100 % remboursé, frais de service compris.`],
  ["Prestataire qui annule : tout recommencer", "Relance automatique", "Si le prestataire annule, votre demande repasse en ligne et les autres offres reçues restent disponibles : vous pouvez en accepter une en un clic."],
  ["Service client qui renvoie vers le prestataire", `Décision sous ${DISPUTE_SLA_HOURS} h`, `Chaque litige a une échéance visible. L'équipe ${APP_NAME} lit les deux versions, regarde les photos et décide : remboursement total, partiel ou versement.`],
  ["Numéro du client visible, messages après un avis négatif", "Coordonnées protégées", "Numéros et e-mails masqués dans la messagerie. Le prestataire voit l'adresse après paiement, et votre numéro uniquement si vous choisissez de le partager pour cette mission."],
  ["Avis biaisés par peur des représailles", "Avis en double aveugle", `Aucun des deux ne voit l'avis de l'autre avant d'avoir noté. Publication simultanée, ou au bout de ${REVIEW_BLIND_DAYS} jours.`],
  ["Commission opaque, prélevée des deux côtés sans le dire", "Prix transparent", `Frais client de ${pct(CLIENT_FEE_RATE)} (plafonnés à 25 €), commission prestataire de ${pct(PROVIDER_COMMISSION_RATE)} sur la main-d'œuvre uniquement. Le même détail est affiché au client et au prestataire.`],
  ["Tarifs tirés vers le bas, prestataires sous-payés", "Tarif plancher par service", "Aucune offre possible sous le minimum horaire de la catégorie. Les frais de déplacement, importants en Guyane, sont proposés selon la distance réelle."],
  ["Qualité variable des prestataires", "Vérification et fiabilité", "Identité, adresse et IBAN vérifiés, avis certifiés après mission payée, et un indicateur de fiabilité (missions honorées, absences comptées double)."],
];

export default function GuaranteesPage() {
  return (
    <div className="container-app max-w-4xl py-10">
      <h1 className="heading text-4xl">Nos garanties</h1>
      <p className="mt-2 text-slate-600">Nous avons étudié les retours des clients et des prestataires des plateformes existantes. Voici, point par point, ce que {APP_NAME} fait différemment.</p>
      <div className="mt-8 space-y-3">
        {ITEMS.map(([problem, title, text]) => (
          <div key={title} className="card grid gap-2 p-5 sm:grid-cols-[220px_1fr]">
            <p className="text-sm text-slate-500"><span className="font-semibold">Problème fréquent :</span><br />{problem}</p>
            <div>
              <h2 className="font-semibold text-encre">{title}</h2>
              <p className="text-sm text-slate-700">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
