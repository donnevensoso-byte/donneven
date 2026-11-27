// Engagements du contrat de location : les mêmes sur le modèle public (/contrat-de-location)
// et sur le contrat de chaque réservation. Les deux membres les acceptent en ligne.

export const CONTRACT_COMMITMENTS = [
  "Le propriétaire certifie être propriétaire du matériel, qu'il est en bon état de fonctionnement et conforme à la réglementation, et fournit les consignes d'utilisation et de sécurité.",
  "Le locataire utilise le matériel en « bon père de famille », conformément à sa destination et aux consignes reçues, avec les équipements de protection adaptés. Il ne le prête ni ne le sous-loue.",
  "Le locataire est responsable du matériel pendant toute la durée de la location (vol, perte, casse hors usure normale). Il vérifie auprès de son assureur (responsabilité civile / multirisque habitation) la couverture des biens loués.",
  "Le matériel est rendu propre, à la date et à l'heure convenues, avec le plein de carburant le cas échéant. Tout retard non convenu peut être facturé au tarif journalier.",
  "En cas de panne, le locataire prévient immédiatement le propriétaire et n'entreprend aucune réparation sans son accord.",
  "La caution éventuelle est remise au propriétaire lors de la remise et restituée au retour du matériel en bon état, déduction faite des dommages constatés ensemble, photos de l'état des lieux à l'appui.",
  "Zouti met en relation les membres et n'est pas partie au présent contrat.",
];

export function ContractCommitments() {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {CONTRACT_COMMITMENTS.map((c) => (
        <li key={c}>{c}</li>
      ))}
    </ul>
  );
}
