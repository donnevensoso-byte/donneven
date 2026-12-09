# ServiPro

**Les services à domicile en Guyane** : ménage, jardinage et débroussaillage, bricolage, entretien de climatiseurs, nettoyage haute pression, déménagement, garde d'enfants, cours particuliers, aide aux seniors, garde d'animaux et informatique.

> Le nom de la marque se change en une ligne dans `src/lib/constants.ts` (`APP_NAME`).

L'application reprend le principe de Yoojo : demande guidée, offres de prestataires vérifiés, réservation au prix fixé d'avance et Pass Sérénité. Elle corrige les défauts relevés dans les avis et l'adapte à la Guyane. L'analyse complète se trouve dans [`docs/ANALYSE-YOOJO.md`](docs/ANALYSE-YOOJO.md).

C'est une application web **mobile-first et installable (PWA)** : barre de navigation façon appli, ajout à l'écran d'accueil, photos prises depuis le téléphone.
Sur téléphone : pas de flash au toucher, réponse immédiate aux appuis, pas de zoom sur les champs, respect de l'encoche et de la barre d'accueil, clavier adapté à chaque champ.

## Aperçu

| Accueil | Estimation instantanée | Comparer les offres | Messagerie protégée |
| --- | --- | --- | --- |
| ![](docs/captures/01-accueil.png) | ![](docs/captures/02-demande-estimation.png) | ![](docs/captures/03-comparer-offres.png) | ![](docs/captures/04-messagerie-protegee.png) |

Autres captures : [accueil sur ordinateur](docs/captures/08-ordi-accueil.png), [garanties](docs/captures/05-garanties.png), [espace prestataire](docs/captures/06-espace-prestataire.png), [administration](docs/captures/07-administration.png).

## Fonctionnalités

### Clients
- **Demande guidée en 5 étapes** : service, détails, date et lieu, description et photos, récapitulatif. Un formulaire intelligent propre à chaque catégorie estime **la durée, le budget et le nombre de personnes** en direct.
- Mission ponctuelle ou **récurrente** (chaque semaine, toutes les deux semaines, chaque mois).
- **Comparaison des offres au prix total** : note, avis certifiés, badge de vérification, fiabilité, langues parlées et coût après crédit d'impôt.
- Messagerie par offre. **Numéros et e-mails masqués automatiquement.**
- **Paiement en séquestre** (Stripe Checkout, ou mode démo sans clé). Le client valide la mission, ou signale un problème, ce qui gèle le paiement.
- Annulation : remboursement intégral, frais compris, jusqu'à 24 h avant.
- Avis en **double aveugle**, avec des notes de ponctualité et de qualité.
- Favoris et **demande directe** à un prestataire.
- **Pass Sérénité** : frais de service offerts (démo : 30 jours activés en un clic).

### Prestataires
- Profil avec services, tarifs, expérience, langues, rayon en km, communes supplémentaires (fleuve, Est) et jours de disponibilité.
- **« Missions près de chez vous »** : demandes filtrées par compétence et par zone, triées par distance, avec les demandes directes en tête.
- Offre avec **calcul en direct de la somme nette** : commission de 12 % sur la main-d'œuvre seulement. Tarif plancher appliqué.
- Tableau de bord : gains du mois, montants en séquestre, note, fiabilité, missions et historique.
- Déclaration SAP et SIRET : affiche le crédit d'impôt de 50 % aux clients.
- Simulateur de revenus sur la page `/devenir-prestataire`.

### Administration (`/admin`)
- Indicateurs : membres, volume d'affaires, montants en séquestre, revenu de la plateforme.
- **File des litiges** avec échéance à 48 h : remboursement total, partiel ou versement au prestataire, avec un message aux deux parties.
- Vérification des identités, adresses et IBAN (documents privés). Suspension de comptes.

## Démarrage rapide

Prérequis : Node.js 20 ou plus.

```bash
cd servipro
cp .env.example .env          # puis renseignez AUTH_SECRET (openssl rand -base64 32)
npm install
npm run setup                 # crée la base SQLite et charge les données de démo
npm run dev                   # http://localhost:3000
```

Comptes de démo (mot de passe `servipro2026`) :

| E-mail | Rôle |
| --- | --- |
| `client@servipro.test` | Maëlys, cliente à Rémire-Montjoly avec Pass Sérénité : 3 offres à comparer, une mission à valider, une à payer, un litige en cours |
| `prestataire@servipro.test` | Jordan, jardinier et bricoleur à Cayenne : missions à venir, offres en attente, missions disponibles |
| `admin@servipro.test` | Administration : un litige à trancher, des vérifications à traiter |

Les données de démo comprennent 18 prestataires répartis sur la Guyane (Saint-Laurent, Kourou, Maripasoula, Awala…), 8 clients, 38 demandes, 30 réservations dans tous les états et 46 avis.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` puis `npm start` | Build et serveur de production |
| `npm test` | Tests unitaires : estimation, prix, annulation, masquage, fiabilité, géographie, IBAN, fuseau horaire |
| `npm run lint` | Vérification TypeScript |
| `npm run db:seed` | Recharge les données de démo (vide d'abord les tables) |
| `SEED_WORST=1 npm run db:seed` | Ajoute un jeu « pire cas » (noms très longs, emoji, diacritiques, e-mail interminable, gros montants, 0 et 1 mission) pour éprouver l'interface |
| `node scripts/e2e.cjs` | Parcours complet avec Playwright, sur l'application lancée avec une base fraîche |

## Architecture

- **Next.js 16** (App Router, Server Components, Server Actions), **React 19** et **TypeScript**
- **Prisma 6** : SQLite en local. Passez `provider` à `postgresql` dans `prisma/schema.prisma` pour la production.
- **Tailwind CSS 4**, design system dans [`DESIGN.md`](DESIGN.md) : fond toile `#f2f4f5`, cartes blanches de 28 px détachées par une ombre douce, pastilles, un seul accent violet `#5433eb`, police **Inter** à l'interlettrage serré, icônes **Lucide**
- **Animations** en CSS, sans bibliothèque : sur l'accueil, constellation de cartes flottantes, titre révélé ligne par ligne, compteurs, fil d'activité défilant, estimateur dont les valeurs roulent, six engagements démontrés par des illustrations animées (rotation automatique) ; ailleurs, menu, étapes de l'assistant, volets, nouveaux messages, retour à l'appui. Mode « mouvement réduit » respecté (mouvements continus arrêtés, fondus à la place)
- Authentification maison : mots de passe hachés avec bcrypt, session JWT dans un cookie `httpOnly`
- **Stripe Checkout** et webhook `/api/stripe/webhook`, activés dès que `STRIPE_SECRET_KEY` est défini

```
prisma/            schéma et données de démo
src/app/           pages (accueil, demande, offres, réservations, messages, missions, compte, admin…)
src/app/actions/   server actions (auth, demandes et offres, réservations, messages, profil, admin)
src/components/    composants d'interface et formulaires
src/lib/           règles métier : catégories, estimation, prix, protections, Guyane, réservations
tests/             tests unitaires (Vitest)
docs/              analyse de Yoojo et captures
```

### Règles métier
Elles se modifient dans `src/lib/pricing.ts`, `src/lib/rules.ts` et `src/lib/categories.ts`.
- Frais client : 8 % (2 € minimum, 25 € maximum), 0 € avec le Pass Sérénité. Commission prestataire : 12 % de la main-d'œuvre.
- Plancher horaire par catégorie : de 13 €/h (garde d'enfants, animaux) à 25 €/h (climatisation).
- Validation automatique 72 h après « mission terminée ». Litige tranché sous 48 h. Avis publiés au plus tard 14 jours après la mission.
- Annulation par le client moins de 24 h avant : 30 % de la main-d'œuvre vont au prestataire.
- Fiabilité : missions honorées divisées par missions acceptées, les absences comptant double. Affichée à partir de 3 missions.

## Mise en production : à faire

1. **Paiement en séquestre réel** : Stripe Connect (comptes Express pour les prestataires, *separate charges and transfers*). Le virement part au moment de `completeBooking`. Le Pass Sérénité passe en abonnement Stripe.
2. **Tâches planifiées** : appeler `processDue()` (versements automatiques, expirations) par une tâche cron toutes les 15 minutes, et créer les occurrences des missions récurrentes. Pour l'instant, ces traitements tournent à l'affichage des pages.
3. **Juridique** : faire relire les CGU (modèle dans `/cgu`), vérifier le statut d'intermédiaire, la TVA (non applicable en Guyane, mais octroi de mer et régime des plateformes à vérifier) et les obligations DAC7 (déclaration des revenus des prestataires).
4. **Assurance** responsabilité civile de la plateforme pour les dégâts pendant les missions.
5. **Crédit d'impôt immédiat** : API « avance immédiate » de l'Urssaf, pour que le client ne paie que 50 % tout de suite.
6. **Notifications** : e-mail, SMS ou WhatsApp Business dans `src/lib/notifications.ts`. Appel masqué avec Twilio Proxy.
7. **Base et fichiers** : PostgreSQL, et photos sur S3 ou R2 au lieu du disque local (`src/lib/uploads.ts`).
8. **Applis natives** : la PWA s'installe déjà. Pour l'App Store et Google Play, emballer avec Capacitor.
9. **Marque** : vérifier la disponibilité du nom « ServiPro » à l'INPI et des noms de domaine avant le lancement.

> `npm audit` signale des vulnérabilités dans des dépendances de la CLI Prisma 6 (outil de développement, absent de l'exécution). Elles disparaîtront avec la migration vers Prisma 7.
