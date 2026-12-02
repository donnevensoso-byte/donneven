# Analyse de Yoojo et réponse de ServiPro

Sources (décembre 2026) : fiche App Store de *Yoojo – Service à domicile* (NetDistrict, version 18.1.0, note 4,9/5 sur environ 29 000 avis, n° 20 des applis Style de vie gratuites), avis publiés sur cette fiche et avis publics sur des sites tiers (GoWork, Trustpilot, Test-Achats, blogs). Les avis tiers sont peu vérifiables. Les blogs « avis 2026 » sont souvent affiliés (parrainage). Ils ont été lus avec prudence.

## Ce que fait Yoojo

- Mise en relation entre particuliers et prestataires indépendants (« jobbers ») dans 9 catégories : ménage, bricolage, déménagement, jardinage, garde d'enfants, cours particuliers, aide à la personne, garde d'animaux, informatique.
- Le client publie une demande grâce à un **formulaire intelligent** qui estime les heures et la rémunération. Il reçoit des offres, compare les profils et réserve avec un **tarif horaire et une durée fixés d'avance**.
- Vérification de l'identité, de l'adresse et du compte bancaire des prestataires. Les **avis sont certifiés** : seuls les clients ayant payé une prestation peuvent noter.
- **Pass Sérénité** : abonnement qui automatise les paiements, permet de planifier les prestations et supprime les frais de service.
- Deux applis séparées (client et prestataire) et une messagerie intégrée.

## Avantages

| Point fort | Pourquoi c'est important |
| --- | --- |
| Réactivité | Les avis parlent de 4 à 6 offres juste après la publication. |
| Estimation guidée | Le client sait combien d'heures et quel budget prévoir, sans connaître le métier. |
| Confiance | Prestataires vérifiés (identité, adresse, IBAN) et avis certifiés après paiement. |
| Prix connu d'avance | Le tarif horaire et la durée sont fixés à la réservation. |
| Fidélisation | Le Pass Sérénité supprime les frais et automatise les missions récurrentes. |
| Couverture fonctionnelle | 9 catégories du quotidien dans une seule appli. |
| Note très élevée | 4,9/5 sur environ 29 000 avis, mises à jour fréquentes (plusieurs par mois). |

## Inconvénients relevés

1. **Sécurité et vie privée du client.** Un avis App Store raconte qu'après une note de 3 étoiles, le prestataire a envoyé un SMS à la cliente. Il connaissait déjà son numéro et son adresse. La cliente demande un appel masqué et des avis anonymes publiés en différé, « comme Uber ».
2. **Litiges mal protégés.** Un client cite une prestation non réalisée : le service client lui conseille d'attendre un geste du prestataire. La réponse officielle de Yoojo confirme qu'« une fois le paiement validé, le montant est définitivement reversé au prestataire ». Le client n'a alors plus de levier.
3. **Frais de service non remboursés.** Plusieurs avis tiers signalent des frais de service conservés après une annulation ou une absence du prestataire. Les blogs indiquent qu'ils sont remboursés en avoir et non en argent.
4. **Commissions opaques.** Des prestataires rapportent une commission d'environ 20 % et difficile à trouver. Ils estiment aussi que la plateforme prélève « des deux côtés sans le dire ».
5. **Rémunération tirée vers le bas.** Un prestataire cite une offre à 12 € pour une à deux heures de travail, hors déplacement et fournitures, soit moins que le SMIC.
6. **Qualité variable.** Les prestataires sont des indépendants, et des avis parlent d'absences et de travail bâclé.
7. **Suivi publicitaire.** La fiche App Store déclare que des données d'utilisation et de diagnostic peuvent servir à suivre l'utilisateur sur d'autres applis et sites.
8. **Transparence produit.** Les notes de version sont génériques (« petites améliorations »). Aucune fonction d'accessibilité n'est déclarée.
9. **Rien de spécifique à la Guyane** n'est visible : ni communes du fleuve, ni langues locales, ni catégories comme le débroussaillage ou l'entretien des climatiseurs, ni prise en compte des distances.

## Comment ServiPro résout ces problèmes

| Problème | Solution dans ServiPro | Où dans le code |
| --- | --- | --- |
| 1. Numéro exposé, représailles après un avis | Numéros et e-mails **masqués automatiquement** dans la messagerie. Adresse transmise au seul prestataire retenu, **après paiement**. Le client partage son numéro **s'il le veut**, mission par mission. | `src/lib/rules.ts` (`maskContacts`), `app/actions/messages.ts`, `app/reservations/[id]` |
| 1. Avis biaisés | **Double aveugle** : chacun note sans voir la note de l'autre. Publication simultanée, ou au bout de 14 jours. | `reviewPublishDate`, `app/actions/bookings.ts` (`leaveReview`) |
| 2. Argent versé avant la fin du litige | **Séquestre** : le prestataire est payé quand le client valide, ou 72 h après la fin déclarée. Un signalement **gèle le paiement**. L'admin tranche **sous 48 h** (remboursement total, partiel ou versement), avec une échéance visible des deux côtés. | `src/lib/bookings.ts`, `app/actions/admin.ts` (`resolveDispute`), `/admin` |
| 3. Frais non remboursés | Annulation plus de 24 h avant, annulation par le prestataire ou absence confirmée : **100 % remboursés, frais compris**, en argent. Si le prestataire annule, **la demande repart en ligne** et les autres offres restent disponibles. | `cancelOutcome`, `cancelBooking` |
| 4. Commissions opaques | 8 % côté client (2 € minimum, 25 € maximum), 12 % côté prestataire, **sur la main-d'œuvre seulement** : rien sur le déplacement ni les fournitures. **Le même détail du prix** est affiché au client et au prestataire. | `src/lib/pricing.ts`, `components/PriceBreakdown.tsx` |
| 5. Prestataires sous-payés | **Tarif plancher par catégorie**, appliqué à l'écran et sur le serveur. Frais de déplacement conseillés selon la distance réelle. Le prestataire touche **30 % de la main-d'œuvre** si le client annule moins de 24 h avant. | `categories.ts` (`minHourly`), `makeOffer` |
| 6. Qualité variable | Badges de vérification sur 3 niveaux, **indicateur de fiabilité** (absences comptées double), notes de ponctualité et de qualité, favoris et demande directe au prestataire de son choix. | `reliability`, `components/Badges.tsx` |
| 7. Suivi publicitaire | Aucun traceur tiers. Polices auto-hébergées par Next.js, aucun script publicitaire. | `app/layout.tsx` |
| 9. Rien pour la Guyane | Voir ci-dessous. | |

## Ce qui est propre à la Guyane

- **22 communes** et 5 bassins de vie. Les communes **sans accès routier** (Maripasoula, Grand-Santi, Papaïchton, Saül, Camopi, Ouanary, Saint-Élie) ne reçoivent que des prestataires présents sur place ou qui les ont ajoutées à leur zone.
- **Distances routières** estimées entre communes : rayon d'intervention en km et frais de déplacement conseillés (10 km offerts, puis 0,35 €/km).
- **Catégories locales** : jardinage et débroussaillage (palmiers, cocotiers, friches), entretien de climatiseurs (avec l'avertissement réglementaire sur les fluides frigorigènes), nettoyage haute pression (mousses de la saison des pluies), jalousies et moustiquaires.
- **Langues** : français, créole guyanais, portugais du Brésil, sranan tongo et nenge, espagnol, anglais, créole haïtien, hmong, néerlandais. Filtre dans l'annuaire.
- Heure de Cayenne (UTC-3), numéros +594 et +694, pirogue et avion mentionnés pour le fleuve.
- **Crédit d'impôt de 50 %** affiché (coût réel après crédit d'impôt) quand le prestataire est déclaré « services à la personne ».

## Ce qui reste à faire pour égaler Yoojo en production

Ces points ne relèvent pas du code. Ils sont détaillés dans le README.

- Paiement réel en séquestre : Stripe Connect, avec la charge encaissée et les virements aux prestataires décalés.
- Appli native iOS et Android : la PWA s'installe déjà. Pour les stores, emballer avec Capacitor ou écrire une appli Expo.
- Assurance responsabilité civile de la plateforme pour les dégâts pendant les missions.
- Avance immédiate du crédit d'impôt via l'API Urssaf, pour que le client ne paie que 50 % tout de suite.
- Appel masqué (Twilio Proxy) et notifications SMS ou WhatsApp.
