import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { quote } from "../src/lib/pricing";
import { estimate } from "../src/lib/estimate";
import { getCategory, type CategoryId } from "../src/lib/categories";
import { addDays, startOf, todayLocal } from "../src/lib/dates";
import { AUTO_RELEASE_HOURS, DISPUTE_SLA_HOURS, HOUR, DAY } from "../src/lib/rules";

const prisma = new PrismaClient();
const PASSWORD = "servipro2026";

type ProviderSeed = {
  key: string;
  firstName: string;
  lastName: string;
  commune: string;
  languages: string;
  headline: string;
  bio: string;
  sap?: boolean;
  radiusKm?: number;
  serviceCommunes?: string;
  skills: { category: CategoryId; rate: number; experience: number; description: string }[];
};

const PROVIDERS: ProviderSeed[] = [
  {
    key: "jordan",
    firstName: "Jordan",
    lastName: "Lapierre",
    commune: "Cayenne",
    languages: "fr,gcr,en",
    headline: "Jardinier et bricoleur sur l'île de Cayenne",
    bio: "Auto-entrepreneur depuis 6 ans, je m'occupe de jardins, de débroussaillage et de petits travaux. J'ai ma débroussailleuse, mon nettoyeur haute pression et ma remorque pour évacuer les déchets verts.",
    sap: true,
    skills: [
      { category: "jardinage", rate: 2300, experience: 6, description: "Débroussaillage, taille de haies, cocotiers jusqu'à 8 m." },
      { category: "bricolage", rate: 2500, experience: 5, description: "Moustiquaires, montage de meubles, fixations." },
      { category: "haute-pression", rate: 2700, experience: 4, description: "Terrasses, dalles et toitures en tôle." },
    ],
  },
  {
    key: "fabiola",
    firstName: "Fabiola",
    lastName: "Da Silva",
    commune: "Matoury",
    languages: "fr,pt,gcr",
    headline: "Ménage soigné, jalousies impeccables",
    bio: "Je fais le ménage chez des particuliers depuis 10 ans. Ponctuelle et discrète, j'apporte mes produits si vous le souhaitez. Falo português.",
    sap: true,
    skills: [{ category: "menage", rate: 1800, experience: 10, description: "Ménage régulier, grand ménage, repassage." }],
  },
  {
    key: "mickael",
    firstName: "Mickaël",
    lastName: "Clet",
    commune: "Rémire-Montjoly",
    languages: "fr,gcr",
    headline: "Nettoyage de climatiseurs et petite électricité",
    bio: "Électricien de formation. Je nettoie vos splits (filtres, turbine, bac et évacuation) : un climatiseur propre consomme moins et ne sent plus le moisi.",
    skills: [
      { category: "climatisation", rate: 3500, experience: 8, description: "Nettoyage complet avec housse de lavage et produit désinfectant." },
      { category: "bricolage", rate: 3000, experience: 8, description: "Prises, luminaires, ventilateurs de plafond." },
    ],
  },
  {
    key: "anapaula",
    firstName: "Ana Paula",
    lastName: "Ribeiro",
    commune: "Cayenne",
    languages: "fr,pt,es",
    headline: "Baby-sitter diplômée (CAP AEPE)",
    bio: "Maman de deux enfants et titulaire du CAP Accompagnant éducatif petite enfance. Sorties d'école, mercredis, soirées.",
    sap: true,
    skills: [{ category: "garde-enfants", rate: 1500, experience: 7, description: "Enfants de 0 à 12 ans, aide aux devoirs possible." }],
  },
  {
    key: "johan",
    firstName: "Johan",
    lastName: "Pinas",
    commune: "Saint-Laurent-du-Maroni",
    languages: "fr,srn,nl,en",
    headline: "Déménagements dans l'Ouest, avec utilitaire",
    bio: "J'ai un utilitaire de 12 m³ et je fais aussi les trajets Saint-Laurent – Kourou – Cayenne. Sangles, couvertures et diable fournis.",
    radiusKm: 60,
    skills: [
      { category: "demenagement", rate: 2400, experience: 5, description: "Utilitaire 12 m³, 2 personnes sur demande." },
      { category: "bricolage", rate: 2200, experience: 3, description: "Montage et démontage de meubles." },
    ],
  },
  {
    key: "ludivine",
    firstName: "Ludivine",
    lastName: "Bernard",
    commune: "Kourou",
    languages: "fr,en",
    headline: "Professeure de maths, du collège au bac",
    bio: "Ingénieure au Centre spatial, je donne des cours de maths et de physique le soir et le week-end. Méthode, confiance, résultats.",
    sap: true,
    skills: [{ category: "cours", rate: 2500, experience: 9, description: "Maths et physique-chimie, préparation au brevet et au bac." }],
  },
  {
    key: "chong",
    firstName: "Chong",
    lastName: "Yang",
    commune: "Roura",
    languages: "fr,hmn",
    headline: "Entretien de jardins et vergers, Cacao et alentours",
    bio: "Agriculteur à Cacao, j'entretiens aussi les jardins et vergers : arbres fruitiers, haies, abattis.",
    radiusKm: 35,
    skills: [{ category: "jardinage", rate: 2000, experience: 15, description: "Arbres fruitiers, débroussaillage de terrains en friche." }],
  },
  {
    key: "rosemonde",
    firstName: "Rosemonde",
    lastName: "Désir",
    commune: "Cayenne",
    languages: "fr,ht,gcr",
    headline: "Aide et compagnie pour nos aînés",
    bio: "Auxiliaire de vie pendant 12 ans, j'accompagne les personnes âgées pour les courses, les rendez-vous médicaux et les papiers.",
    sap: true,
    skills: [
      { category: "aide-seniors", rate: 1800, experience: 12, description: "Courses, rendez-vous à l'hôpital, aide administrative." },
      { category: "menage", rate: 1700, experience: 12, description: "Ménage léger et repassage." },
    ],
  },
  {
    key: "thomas",
    firstName: "Thomas",
    lastName: "Leroy",
    commune: "Kourou",
    languages: "fr,en",
    headline: "Dépannage informatique et démarches en ligne",
    bio: "Technicien informatique : box internet, imprimantes, ordinateurs lents, et aide pour les démarches CAF, ANTS ou impôts.",
    sap: true,
    radiusKm: 70,
    skills: [{ category: "informatique", rate: 2800, experience: 6, description: "PC, Mac, box, imprimantes, initiation." }],
  },
  {
    key: "nathalie",
    firstName: "Nathalie",
    lastName: "Mathurin",
    commune: "Matoury",
    languages: "fr,gcr",
    headline: "Garde de chiens et de chats",
    bio: "Amoureuse des animaux, je garde vos compagnons pendant vos vacances en métropole ou aux Antilles. Visites deux fois par jour, photos à chaque passage.",
    skills: [{ category: "animaux", rate: 1500, experience: 4, description: "Visites, promenades, administration de traitements." }],
  },
  {
    key: "wesley",
    firstName: "Wesley",
    lastName: "Adolphe",
    commune: "Matoury",
    languages: "fr,gcr",
    headline: "Peinture, montage de meubles, petites réparations",
    bio: "Bricoleur polyvalent, je travaille proprement et je protège vos sols. Devis clair avant de commencer.",
    skills: [
      { category: "bricolage", rate: 2400, experience: 7, description: "Peinture intérieure et extérieure, montage de cuisines." },
      { category: "demenagement", rate: 2000, experience: 3, description: "Manutention, chargement et déchargement." },
    ],
  },
  {
    key: "carla",
    firstName: "Carla",
    lastName: "Mendes",
    commune: "Saint-Laurent-du-Maroni",
    languages: "fr,pt,srn",
    headline: "Ménage et repassage à Saint-Laurent",
    bio: "Je fais le ménage à Saint-Laurent, Mana et Apatou. Fiable et rapide.",
    radiusKm: 50,
    skills: [{ category: "menage", rate: 1600, experience: 5, description: "Ménage régulier et fin de bail." }],
  },
  {
    key: "alexis",
    firstName: "Alexis",
    lastName: "Euzet",
    commune: "Macouria",
    languages: "fr,gcr",
    headline: "Karcher : terrasses, toitures, façades",
    bio: "Matériel professionnel thermique, je n'ai pas besoin de votre électricité. Traitement anti-mousse en option.",
    radiusKm: 40,
    skills: [
      { category: "haute-pression", rate: 2600, experience: 5, description: "Toitures, façades, terrasses, gouttières." },
      { category: "jardinage", rate: 2200, experience: 5, description: "Tonte et débroussaillage." },
    ],
  },
  {
    key: "marieclaire",
    firstName: "Marie-Claire",
    lastName: "Lony",
    commune: "Cayenne",
    languages: "fr,gcr,en",
    headline: "Cours de français et aide aux devoirs",
    bio: "Professeure des écoles à la retraite. Lecture, écriture, méthodologie : j'aide les enfants à reprendre confiance.",
    sap: true,
    skills: [{ category: "cours", rate: 2000, experience: 30, description: "Primaire et collège, français et aide aux devoirs." }],
  },
  {
    key: "ricardo",
    firstName: "Ricardo",
    lastName: "Gomes",
    commune: "Kourou",
    languages: "fr,pt,es",
    headline: "Peintre et carreleur",
    bio: "Plus de 10 ans dans le bâtiment. Peinture, petits carrelages, joints de salle de bain.",
    radiusKm: 40,
    skills: [{ category: "bricolage", rate: 2600, experience: 11, description: "Peinture, joints, petits carrelages." }],
  },
  {
    key: "samuel",
    firstName: "Samuel",
    lastName: "Amayota",
    commune: "Maripasoula",
    languages: "fr,srn",
    headline: "Bricolage et jardinage à Maripasoula",
    bio: "J'interviens à Maripasoula et Papaïchton (pirogue). Débroussaillage, réparations de carbets, montage.",
    radiusKm: 0,
    serviceCommunes: "Papaïchton",
    skills: [
      { category: "jardinage", rate: 2000, experience: 8, description: "Débroussaillage au sabre et à la débroussailleuse." },
      { category: "bricolage", rate: 2200, experience: 8, description: "Carbets, menuiserie simple." },
    ],
  },
  {
    key: "ines",
    firstName: "Inès",
    lastName: "Ramdine",
    commune: "Rémire-Montjoly",
    languages: "fr,en,es",
    headline: "Étudiante, baby-sitting et garde d'animaux",
    bio: "Étudiante à l'Université de Guyane, disponible en soirée et le week-end. Brevet de secourisme (PSC1).",
    skills: [
      { category: "garde-enfants", rate: 1400, experience: 3, description: "Soirées, week-ends, vacances." },
      { category: "animaux", rate: 1300, experience: 2, description: "Promenades et visites." },
    ],
  },
  {
    key: "david",
    firstName: "David",
    lastName: "Tiouka",
    commune: "Awala-Yalimapo",
    languages: "fr,en",
    headline: "Jardinage et petits travaux à Mana et Awala",
    bio: "J'entretiens jardins et terrains entre Awala, Mana et Saint-Laurent.",
    radiusKm: 45,
    skills: [{ category: "jardinage", rate: 1900, experience: 6, description: "Tonte, débroussaillage, élagage léger." }],
  },
];

const CLIENTS = [
  { key: "maelys", firstName: "Maëlys", lastName: "Joseph", commune: "Rémire-Montjoly", email: "client@servipro.test" },
  { key: "patrick", firstName: "Patrick", lastName: "Hô", commune: "Cayenne" },
  { key: "sophie", firstName: "Sophie", lastName: "Martin", commune: "Kourou" },
  { key: "gerard", firstName: "Gérard", lastName: "Thérèse", commune: "Matoury" },
  { key: "lucie", firstName: "Lucie", lastName: "Robo", commune: "Cayenne" },
  { key: "kevin", firstName: "Kévin", lastName: "Sylvestre", commune: "Saint-Laurent-du-Maroni" },
  { key: "aurelie", firstName: "Aurélie", lastName: "Dupuy", commune: "Macouria" },
  { key: "jeanmarc", firstName: "Jean-Marc", lastName: "Ostorero", commune: "Rémire-Montjoly" },
];

const REVIEW_TEXTS = [
  "Travail impeccable, ponctuel et très aimable. Je recommande sans hésiter.",
  "Très bon travail, rapide et propre. Merci !",
  "Arrivé à l'heure, efficace, résultat au-delà de mes attentes.",
  "Sérieux et de bon conseil. Je referai appel à ses services.",
  "Bonne prestation, un peu de retard à cause de la pluie mais il a prévenu.",
  "Super ! Communication facile, prix respecté au centime près.",
  "Mes enfants l'adorent, très à l'écoute.",
  "Très professionnel, il a même laissé le chantier plus propre qu'avant.",
];

const CLIENT_REVIEW_TEXTS = ["Client accueillant et clair sur ses attentes.", "Très bon accueil, paiement rapide.", "Mission bien préparée, merci !"];

// ——— Jeu « pire cas » (SEED_WORST=1) : données réalistes mais extrêmes, pour éprouver l'interface ———
const WORST = process.env.SEED_WORST === "1";
if (WORST) {
  PROVIDERS.push(
    {
      key: "aleksandra",
      firstName: "Aleksandra",
      lastName: "Wiśniewska-Kowalczyk",
      commune: "Rémire-Montjoly",
      languages: "fr,en,es,pt,nl,gcr",
      headline: "Ménage, repassage et aide aux seniors expérimentée sur l'île de Cayenne, Macouria et Montsinéry-Tonnegrande",
      bio: "Plus de quinze ans d'expérience. Joignable sur https://example.com/profils/aleksandra-wisniewska-kowalczyk/disponibilites?semaine=prochaine",
      sap: true,
      skills: [{ category: "menage", rate: 3500, experience: 15, description: "Grand ménage, fin de bail, repassage, vitres, jalousies, terrasses et nettoyage après travaux" }],
    },
    { key: "j", firstName: "J", lastName: "Ho", commune: "Cayenne", languages: "fr", headline: "Ménage", bio: "Ménage rapide.", skills: [{ category: "menage", rate: 1500, experience: 0, description: "" }] },
    { key: "dang", firstName: "Đặng Thị Ngọc", lastName: "Hân", commune: "Matoury", languages: "fr,hmn", headline: "Ménage soigné", bio: "Ménage et repassage.", skills: [{ category: "menage", rate: 1900, experience: 2, description: "Ménage" }] },
    { key: "fox", firstName: "🦊 Fox", lastName: "Lindqvist", commune: "Cayenne", languages: "fr,en", headline: "Nouveau sur la plateforme", bio: "Première mission bienvenue.", skills: [{ category: "menage", rate: 1600, experience: 1, description: "Ménage" }] },
  );
  CLIENTS.push({ key: "christopher", firstName: "Christopher Alexander", lastName: "Montgomery III", commune: "Rémire-Montjoly", email: "christopher.alexander.montgomery.iii+servipro@northwind-industries-holdings.example.com" });
}

async function main() {
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.message.deleteMany(),
    prisma.review.deleteMany(),
    prisma.dispute.deleteMany(),
    prisma.booking.deleteMany(),
    prisma.offer.deleteMany(),
    prisma.job.deleteMany(),
    prisma.skill.deleteMany(),
    prisma.favorite.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const now = new Date();
  const today = todayLocal(now);
  const users: Record<string, { id: string; firstName: string }> = {};

  await prisma.user.create({
    data: { email: "admin@servipro.test", passwordHash, firstName: "Équipe", lastName: "ServiPro", role: "ADMIN", commune: "Cayenne", idStatus: "VERIFIED" },
  });

  for (const [i, p] of PROVIDERS.entries()) {
    const email = p.key === "jordan" ? "prestataire@servipro.test" : `${p.key}@servipro.test`;
    const verified = i % 6 !== 5;
    const u = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: p.firstName,
        lastName: p.lastName,
        commune: p.commune,
        phone: `+594 694 ${String(10 + i).padStart(2, "0")} ${String(20 + i * 3).padStart(2, "0")} ${String(30 + i).padStart(2, "0")}`,
        languages: p.languages,
        bio: p.bio,
        headline: p.headline,
        isProvider: true,
        sapDeclared: Boolean(p.sap),
        siret: p.sap ? `9${String(12345678 + i * 1111).padStart(8, "0")}00011` : null,
        radiusKm: p.radiusKm ?? 25,
        serviceCommunes: p.serviceCommunes ?? "",
        idStatus: verified ? "VERIFIED" : "PENDING",
        addressStatus: verified ? "VERIFIED" : "NONE",
        bankStatus: verified ? "VERIFIED" : "NONE",
        ibanLast4: verified ? String(1000 + i * 37).slice(-4) : null,
        createdAt: new Date(now.getTime() - (400 - i * 15) * DAY),
        skills: { create: p.skills.map((s) => ({ category: s.category, hourlyRate: s.rate, experience: s.experience, description: s.description })) },
      },
    });
    users[p.key] = u;
  }

  for (const [i, c] of CLIENTS.entries()) {
    const u = await prisma.user.create({
      data: {
        email: c.email ?? `${c.key}@servipro.test`,
        passwordHash,
        firstName: c.firstName,
        lastName: c.lastName,
        commune: c.commune,
        address: `${12 + i} rue des ${["Flamboyants", "Palmistes", "Wapas", "Moucayas"][i % 4]}, ${c.commune}`,
        phone: `+594 694 5${i} 12 3${i}`,
        idStatus: i === 3 ? "PENDING" : "VERIFIED",
        addressStatus: "VERIFIED",
        serenityUntil: c.key === "maelys" ? new Date(now.getTime() + 20 * DAY) : null,
        createdAt: new Date(now.getTime() - (200 - i * 10) * DAY),
      },
    });
    users[c.key] = u;
  }

  const provider = (key: string) => PROVIDERS.find((p) => p.key === key)!;

  /** Crée une demande, une offre et (optionnellement) une réservation dans l'état voulu. */
  async function scenario(opts: {
    client: string;
    provider: string;
    category: CategoryId;
    subcategory: string;
    title: string;
    description: string;
    answers: Record<string, unknown>;
    dayOffset: number;
    slot?: string;
    status: "OPEN" | "PENDING_PAYMENT" | "CONFIRMED" | "DONE_BY_PROVIDER" | "COMPLETED" | "DISPUTED";
    extraOffers?: string[];
    reviewByClient?: number;
    reviewByProvider?: boolean;
    reviewText?: string;
    travelFee?: number;
    materialsFee?: number;
  }) {
    const clientSeed = CLIENTS.find((c) => c.key === opts.client)!;
    const est = estimate(opts.category, opts.subcategory, opts.answers);
    const date = addDays(today, opts.dayOffset);
    const slot = opts.slot ?? "MATIN";
    const jobStatus = opts.status === "OPEN" || opts.status === "PENDING_PAYMENT" ? "OPEN" : opts.status === "COMPLETED" ? "DONE" : "BOOKED";
    const job = await prisma.job.create({
      data: {
        clientId: users[opts.client].id,
        category: opts.category,
        subcategory: opts.subcategory,
        title: opts.title,
        description: opts.description,
        answers: JSON.stringify(opts.answers),
        commune: clientSeed.commune,
        address: `${10 + opts.dayOffset * -1 + 3} rue des Flamboyants, ${clientSeed.commune}`,
        date,
        timeSlot: slot,
        estimatedMinutes: est.minutes,
        helpers: est.helpers,
        status: jobStatus,
        createdAt: new Date(now.getTime() + (opts.dayOffset - 4) * DAY),
      },
    });

    const offerFor = async (key: string, accepted: boolean, idx: number) => {
      const skill = provider(key).skills.find((s) => s.category === opts.category) ?? provider(key).skills[0];
      return prisma.offer.create({
        data: {
          jobId: job.id,
          providerId: users[key].id,
          hourlyRate: skill.rate,
          minutes: est.minutes + (idx === 2 ? 30 : 0),
          travelFee: idx === 0 ? (opts.travelFee ?? 0) : idx * 300,
          materialsFee: idx === 0 ? (opts.materialsFee ?? 0) : 0,
          message: [
            `Bonjour ${clientSeed.firstName}, je suis disponible à cette date. J'ai tout le matériel nécessaire.`,
            `Bonjour, je peux m'en occuper. ${provider(key).skills[0].description}`,
            `Bonjour ! Je prévois un peu plus de temps pour un travail soigné. Au plaisir.`,
          ][idx % 3],
          status: accepted ? "ACCEPTED" : "PENDING",
          createdAt: new Date(job.createdAt.getTime() + (idx + 1) * 2 * HOUR),
        },
      });
    };

    const main = await offerFor(opts.provider, opts.status !== "OPEN", 0);
    for (const [i, k] of (opts.extraOffers ?? []).entries()) await offerFor(k, false, i + 1);

    await prisma.message.createMany({
      data: [
        { offerId: main.id, senderId: users[opts.client].id, body: "Bonjour, merci pour votre offre. Vous pouvez venir avec votre matériel ?", createdAt: new Date(main.createdAt.getTime() + HOUR), readAt: now },
        { offerId: main.id, senderId: users[opts.provider].id, body: "Oui bien sûr, j'apporte tout. À bientôt !", createdAt: new Date(main.createdAt.getTime() + 2 * HOUR), readAt: opts.status === "OPEN" ? null : now },
      ],
    });

    if (opts.status === "OPEN") return { job, offer: main, booking: null };

    const category = getCategory(opts.category)!;
    const client = await prisma.user.findUniqueOrThrow({ where: { id: users[opts.client].id } });
    const q = quote({
      hourlyRate: main.hourlyRate,
      minutes: main.minutes,
      travelFee: main.travelFee,
      materialsFee: main.materialsFee,
      serenity: Boolean(client.serenityUntil && client.serenityUntil > now),
      taxCreditEligible: category.sap && Boolean(provider(opts.provider).sap),
    });
    const startAt = startOf(date, slot);
    const paid = opts.status !== "PENDING_PAYMENT";
    const doneAt = new Date(startAt.getTime() + main.minutes * 60_000);
    const booking = await prisma.booking.create({
      data: {
        jobId: job.id,
        offerId: main.id,
        clientId: users[opts.client].id,
        providerId: users[opts.provider].id,
        startAt,
        minutes: main.minutes,
        hourlyRate: main.hourlyRate,
        labour: q.labour,
        travelFee: q.travelFee,
        materialsFee: q.materialsFee,
        subtotal: q.subtotal,
        clientFee: q.clientFee,
        commission: q.commission,
        total: q.total,
        providerPayout: q.providerPayout,
        taxCredit: q.taxCredit,
        status: opts.status,
        paymentRef: paid ? `demo_${job.id}` : null,
        paidAt: paid ? new Date(job.createdAt.getTime() + DAY) : null,
        providerDoneAt: ["DONE_BY_PROVIDER", "COMPLETED", "DISPUTED"].includes(opts.status) ? doneAt : null,
        autoReleaseAt: opts.status === "DONE_BY_PROVIDER" ? new Date(Math.max(doneAt.getTime(), now.getTime() - 20 * HOUR) + AUTO_RELEASE_HOURS * HOUR) : null,
        completedAt: opts.status === "COMPLETED" ? new Date(doneAt.getTime() + 3 * HOUR) : null,
        payoutAt: opts.status === "COMPLETED" ? new Date(doneAt.getTime() + 3 * HOUR) : null,
      },
    });

    if (opts.status === "COMPLETED" && opts.reviewByClient) {
      const both = opts.reviewByProvider !== false;
      const publishedAt = both ? new Date(doneAt.getTime() + DAY) : new Date(doneAt.getTime() + 14 * DAY);
      await prisma.review.create({
        data: {
          bookingId: booking.id,
          authorId: users[opts.client].id,
          targetId: users[opts.provider].id,
          rating: opts.reviewByClient,
          punctuality: Math.min(5, opts.reviewByClient + (opts.reviewByClient < 5 ? 1 : 0)),
          quality: opts.reviewByClient,
          comment: opts.reviewText ?? REVIEW_TEXTS[Math.abs(opts.dayOffset) % REVIEW_TEXTS.length],
          publishedAt,
          createdAt: new Date(doneAt.getTime() + 5 * HOUR),
        },
      });
      if (both) {
        await prisma.review.create({
          data: {
            bookingId: booking.id,
            authorId: users[opts.provider].id,
            targetId: users[opts.client].id,
            rating: 5,
            comment: CLIENT_REVIEW_TEXTS[Math.abs(opts.dayOffset) % CLIENT_REVIEW_TEXTS.length],
            publishedAt,
            createdAt: new Date(doneAt.getTime() + DAY),
          },
        });
      }
    }
    return { job, offer: main, booking };
  }

  // Historique : missions terminées avec avis publiés (alimente les notes)
  const history: [string, string, CategoryId, string, string, Record<string, unknown>, number][] = [
    ["patrick", "jordan", "jardinage", "debroussaillage", "Débroussaillage terrain 600 m²", { surface: 600, hauteur: "haute" }, 5],
    ["lucie", "jordan", "bricolage", "moustiquaires", "Pose de 4 moustiquaires", { taches: 4 }, 5],
    ["jeanmarc", "jordan", "haute-pression", "terrasse", "Terrasse en béton à nettoyer", { surface: 60 }, 4],
    ["gerard", "jordan", "jardinage", "palmiers", "Taille de 3 cocotiers", { surface: 200, palmiers: 3 }, 5],
    ["patrick", "fabiola", "menage", "menage-regulier", "Ménage hebdomadaire T3", { surface: 70, sdb: 1 }, 5],
    ["lucie", "fabiola", "menage", "grand-menage", "Grand ménage avant état des lieux", { surface: 55, sdb: 1, jalousies: true }, 5],
    ["gerard", "fabiola", "menage", "repassage", "Ménage et repassage", { surface: 90, sdb: 2, repassage: true }, 5],
    ["jeanmarc", "mickael", "climatisation", "nettoyage-split", "Nettoyage de 3 splits", { splits: 3 }, 5],
    ["patrick", "mickael", "climatisation", "entretien-annuel", "Entretien clim chambre et salon", { splits: 2 }, 5],
    ["lucie", "anapaula", "garde-enfants", "babysitting", "Baby-sitting samedi soir", { heures: 4, enfants: 2 }, 5],
    ["jeanmarc", "anapaula", "garde-enfants", "sortie-ecole", "Sortie d'école", { heures: 2, enfants: 1 }, 5],
    ["kevin", "johan", "demenagement", "transport", "Déménagement T2 Saint-Laurent → Kourou", { logement: "t2", camion: true }, 5],
    ["kevin", "carla", "menage", "grand-menage", "Ménage de fin de bail", { surface: 50, sdb: 1 }, 4],
    ["sophie", "ludivine", "cours", "maths", "Cours de maths 3e", { heures: 1.5, niveau: "college" }, 5],
    ["sophie", "thomas", "informatique", "installation", "Installer box et imprimante", { taches: 2 }, 5],
    ["aurelie", "alexis", "haute-pression", "toiture", "Démoussage toiture", { surface: 120 }, 5],
    ["aurelie", "chong", "jardinage", "taille-haie", "Taille d'une haie de bambous", { surface: 300, hauteur: "moyenne" }, 5],
    ["gerard", "nathalie", "animaux", "garde-domicile", "Garde de 2 chiens pendant 10 jours", { animaux: 2, visites: 20 }, 5],
    ["patrick", "rosemonde", "aide-seniors", "courses", "Courses pour ma mère", { heures: 2 }, 5],
    ["lucie", "marieclaire", "cours", "francais", "Aide aux devoirs CM2", { heures: 1, niveau: "primaire" }, 5],
    ["sophie", "ricardo", "bricolage", "peinture", "Peinture d'une chambre", { taches: 1, peinture: 35 }, 4],
    ["gerard", "wesley", "bricolage", "montage-meuble", "Montage d'une armoire et d'un lit", { taches: 2 }, 5],
    ["jeanmarc", "ines", "garde-enfants", "babysitting", "Soirée baby-sitting", { heures: 3, enfants: 1 }, 5],
  ];
  for (const [i, [client, prov, cat, sub, title, answers, rating]] of history.entries()) {
    await scenario({
      client,
      provider: prov,
      category: cat,
      subcategory: sub,
      title,
      description: title,
      answers,
      dayOffset: -(8 + i * 3),
      status: "COMPLETED",
      reviewByClient: rating,
    });
  }

  // ——— Parcours de la cliente de démo (Maëlys, Rémire-Montjoly, Pass Sérénité actif) ———
  await scenario({
    client: "maelys",
    provider: "jordan",
    category: "jardinage",
    subcategory: "debroussaillage",
    title: "Débroussailler le fond du terrain avant la saison des pluies",
    description: "Environ 500 m² de friche derrière la maison, herbes hautes et quelques arbustes. Accès par le portail latéral.",
    answers: { surface: 500, hauteur: "haute", evacuation: true },
    dayOffset: 0,
    status: "OPEN",
    extraOffers: ["alexis", "chong"],
  });
  const upcoming = await scenario({
    client: "maelys",
    provider: "mickael",
    category: "climatisation",
    subcategory: "nettoyage-split",
    title: "Nettoyage de 3 climatiseurs",
    description: "Trois splits (2 chambres et le salon). Ils sentent un peu le moisi.",
    answers: { splits: 3 },
    dayOffset: 3,
    slot: "APRES_MIDI",
    status: "CONFIRMED",
  });
  await scenario({
    client: "maelys",
    provider: "fabiola",
    category: "menage",
    subcategory: "grand-menage",
    title: "Grand ménage avec jalousies",
    description: "Maison de 90 m², 2 salles de bain. Nettoyage des jalousies de toutes les pièces.",
    answers: { surface: 90, sdb: 2, jalousies: true },
    dayOffset: -1,
    status: "DONE_BY_PROVIDER",
  });
  await scenario({
    client: "maelys",
    provider: "anapaula",
    category: "garde-enfants",
    subcategory: "babysitting",
    title: "Baby-sitting vendredi soir",
    description: "Deux enfants de 4 et 7 ans, repas et coucher.",
    answers: { heures: 4, enfants: 2 },
    dayOffset: 5,
    slot: "SOIR",
    status: "PENDING_PAYMENT",
  });
  await scenario({
    client: "maelys",
    provider: "thomas",
    category: "informatique",
    subcategory: "depannage",
    title: "Ordinateur très lent",
    description: "PC portable de 4 ans qui rame, et imprimante qui ne se connecte plus au wifi.",
    answers: { taches: 2 },
    dayOffset: -6,
    status: "COMPLETED",
  });
  const disputed = await scenario({
    client: "maelys",
    provider: "wesley",
    category: "bricolage",
    subcategory: "peinture",
    title: "Peinture de la varangue",
    description: "Repeindre les murs de la varangue (environ 30 m²). Peinture fournie.",
    answers: { taches: 1, peinture: 30, fournitures: true },
    dayOffset: -3,
    status: "DISPUTED",
  });
  await prisma.dispute.create({
    data: {
      bookingId: disputed.booking!.id,
      openedById: users.maelys.id,
      reason: "INCOMPLETE",
      description: "Un seul mur sur trois a reçu la deuxième couche, et il reste des coulures sur le carrelage.",
      providerResponse: "J'ai manqué de temps à cause de la pluie, je propose de repasser samedi pour finir.",
      deadlineAt: new Date(now.getTime() + (DISPUTE_SLA_HOURS - 10) * HOUR),
      createdAt: new Date(now.getTime() - 10 * HOUR),
    },
  });

  // ——— Parcours du prestataire de démo (Jordan, Cayenne) ———
  await scenario({
    client: "patrick",
    provider: "jordan",
    category: "haute-pression",
    subcategory: "toiture",
    title: "Nettoyage toiture en tôle",
    description: "Toiture de 80 m², beaucoup de mousse noire. Échelle sur place.",
    answers: { surface: 80 },
    dayOffset: 0,
    slot: "MATIN",
    status: "CONFIRMED",
  });
  await scenario({
    client: "jeanmarc",
    provider: "jordan",
    category: "bricolage",
    subcategory: "montage-meuble",
    title: "Monter un meuble TV et 2 étagères",
    description: "Meubles en kit déjà livrés.",
    answers: { taches: 3 },
    dayOffset: 4,
    status: "CONFIRMED",
  });
  await scenario({
    client: "lucie",
    provider: "jordan",
    category: "jardinage",
    subcategory: "tonte",
    title: "Tonte et taille de haie",
    description: "Pelouse de 250 m² et haie de 15 m.",
    answers: { surface: 250, hauteur: "moyenne" },
    dayOffset: 6,
    status: "OPEN",
    extraOffers: ["alexis"],
  });

  if (WORST) {
    // Une seule mission terminée (« 1 mission »), un prestataire sans aucune (« 0 mission »)
    await scenario({ client: "patrick", provider: "aleksandra", category: "menage", subcategory: "grand-menage", title: "Grand ménage", description: "Grand ménage", answers: { surface: 80, sdb: 2 }, dayOffset: -30, status: "COMPLETED", reviewByClient: 5 });
    // Demande au titre très long, avec des offres aux montants élevés, pour la cliente de démo
    await scenario({
      client: "maelys",
      provider: "aleksandra",
      category: "menage",
      subcategory: "grand-menage",
      title: "Grand ménage complet de la maison avant l'état des lieux de sortie, avec jalousies, terrasse couverte et dépendance",
      description: "Maison de 180 m² avec 3 salles de bain, une dépendance et une terrasse couverte. Remise des clés le vendredi.",
      answers: { surface: 180, sdb: 3, repassage: true, jalousies: true },
      dayOffset: 2,
      status: "OPEN",
      extraOffers: ["j", "dang", "fox"],
      materialsFee: 125000,
      travelFee: 4000,
    });
    // Réservation avec le nom le plus long, côté cliente
    await scenario({ client: "maelys", provider: "dang", category: "menage", subcategory: "repassage", title: "Repassage", description: "Deux paniers de linge.", answers: { surface: 20, sdb: 0, repassage: true }, dayOffset: 4, status: "CONFIRMED" });
  }

  // Demandes ouvertes sans offre (visibles dans « Missions près de chez moi »)
  const openJobs: [string, CategoryId, string, string, string, Record<string, unknown>, number][] = [
    ["gerard", "jardinage", "palmiers", "Élaguer 2 cocotiers qui touchent le toit", "Cocotiers d'environ 10 m, noix à faire tomber aussi.", { surface: 150, palmiers: 2 }, 2],
    ["aurelie", "haute-pression", "terrasse", "Nettoyer terrasse et allée", "Terrasse carrelée et allée en béton, environ 90 m² au total.", { surface: 90 }, 3],
    ["sophie", "menage", "menage-regulier", "Ménage chaque semaine (T3)", "Le mardi matin de préférence, produits fournis.", { surface: 75, sdb: 1 }, 1],
    ["kevin", "bricolage", "fixation", "Fixer une TV et des tringles", "TV 55 pouces sur mur en béton, 3 tringles à rideaux.", { taches: 4 }, 2],
    ["patrick", "cours", "anglais", "Cours d'anglais pour lycéen", "Mon fils en 1re a besoin d'aide pour l'oral.", { heures: 1.5, niveau: "lycee" }, 4],
    ["lucie", "animaux", "visite", "Nourrir mes chats pendant 1 semaine", "2 chats, une visite par jour.", { animaux: 2, visites: 7 }, 9],
  ];
  for (const [client, cat, sub, title, description, answers, offset] of openJobs) {
    const c = CLIENTS.find((x) => x.key === client)!;
    const est = estimate(cat, sub, answers);
    await prisma.job.create({
      data: {
        clientId: users[client].id,
        category: cat,
        subcategory: sub,
        title,
        description,
        answers: JSON.stringify(answers),
        commune: c.commune,
        address: `5 allée des Mahots, ${c.commune}`,
        date: addDays(today, offset),
        timeSlot: "MATIN",
        estimatedMinutes: est.minutes,
        helpers: est.helpers,
        recurrence: cat === "menage" ? "WEEKLY" : "NONE",
        createdAt: new Date(now.getTime() - offset * 3 * HOUR),
      },
    });
  }

  // Un message avec coordonnée masquée, pour illustrer la protection
  if (upcoming.offer) {
    await prisma.message.create({
      data: {
        offerId: upcoming.offer.id,
        senderId: users.mickael.id,
        body: "Pour plus simple appelez-moi au [coordonnée masquée]",
        masked: true,
        createdAt: new Date(now.getTime() - 3 * HOUR),
      },
    });
    await prisma.message.create({
      data: { offerId: upcoming.offer.id, senderId: users.mickael.id, body: "Je serai là vers 14 h avec la housse de lavage. Prévoyez un accès à l'eau", createdAt: new Date(now.getTime() - 2 * HOUR) },
    });
  }

  await prisma.notification.createMany({
    data: [
      { userId: users.maelys.id, title: "3 offres reçues", body: "Comparez les offres pour « Débroussailler le fond du terrain ».", link: "/compte/demandes" },
      { userId: users.maelys.id, title: "Mission terminée ?", body: "Validez le grand ménage ou signalez un problème sous 72 h.", link: "/compte/demandes" },
      { userId: users.jordan.id, title: "Nouvelle mission près de chez vous", body: "Élaguer 2 cocotiers à Matoury.", link: "/missions" },
    ],
  });

  const counts = await Promise.all([prisma.user.count(), prisma.job.count(), prisma.booking.count(), prisma.review.count()]);
  console.log(`Seed OK : ${counts[0]} membres, ${counts[1]} demandes, ${counts[2]} réservations, ${counts[3]} avis.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
