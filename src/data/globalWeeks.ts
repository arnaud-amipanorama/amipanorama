export type GlobalWeekDestinationId = "seville" | "montreal" | "londres" | "new-york";

export type GlobalWeekEdition = {
  id: GlobalWeekDestinationId;
  city: string;
  country: string;
  flag: string;
  angle: string;
  image: string;
};

/** Statut de remplissage d’un créneau. Une seule liste, à modifier ici. */
export type SlotStatus = "ouvert" | "bientot_complet" | "complet";

export const SLOT_STATUS_LABEL: Record<SlotStatus, string> = {
  ouvert: "Ouvert",
  bientot_complet: "Bientôt complet",
  complet: "Complet, liste d’attente",
};

export type GlobalWeekSlot = {
  id: string;
  destinationId: GlobalWeekDestinationId;
  startsOn: string;
  endsOn: string;
  label: string;
  status: SlotStatus;
};

/**
 * Point de configuration unique de la landing page Global Weeks.
 * Les dates, capacités, prestations et tarifs ne sont volontairement pas
 * renseignés ici tant qu'une édition n'est pas contractualisée et validée.
 */
export const globalWeeksEditions: GlobalWeekEdition[] = [
  {
    id: "seville",
    city: "Séville",
    country: "Espagne",
    flag: "🇪🇸",
    angle: "Culture, services et immersion collective",
    image: "/Assets/groups/seville-garden.jpg",
  },
  {
    id: "montreal",
    city: "Montréal",
    country: "Canada",
    flag: "🇨🇦",
    angle: "Ouverture nord-américaine et rencontres professionnelles",
    image: "/Assets/groups/montreal-sunset.jpg",
  },
  {
    id: "londres",
    city: "Londres",
    country: "Royaume-Uni",
    flag: "🇬🇧",
    angle: "Business English et environnement international",
    image: "/Assets/groups/london-bridge.jpg",
  },
  {
    id: "new-york",
    city: "New York",
    country: "États-Unis",
    flag: "🇺🇸",
    angle: "Business, culture et énergie collective",
    image: "/Assets/groups/newyork-pano.jpg",
  },
];

/**
 * Créneaux 2027, dans l’ordre chronologique. Seules les dates retenues
 * pour le calendrier figurent ici.
 * Séville : 7 au 13 mars 2027 et 3 au 9 octobre 2027.
 * Montréal : 2 au 9 mai 2027 et 9 au 16 mai 2027.
 * Londres : 6 au 12 juin 2027.
 * New York n’a pas de dates : ne pas en ajouter.
 * Le statut par défaut est « ouvert ». Le modifier ici suffit.
 */
export const globalWeekSlots2027: GlobalWeekSlot[] = [
  {
    id: "seville-2027-03-07",
    destinationId: "seville",
    startsOn: "2027-03-07",
    endsOn: "2027-03-13",
    label: "Du 7 au 13 mars 2027",
    status: "ouvert",
  },
  {
    id: "montreal-2027-05-02",
    destinationId: "montreal",
    startsOn: "2027-05-02",
    endsOn: "2027-05-09",
    label: "Du 2 au 9 mai 2027",
    status: "ouvert",
  },
  {
    id: "montreal-2027-05-09",
    destinationId: "montreal",
    startsOn: "2027-05-09",
    endsOn: "2027-05-16",
    label: "Du 9 au 16 mai 2027",
    status: "ouvert",
  },
  {
    id: "londres-2027-06-06",
    destinationId: "londres",
    startsOn: "2027-06-06",
    endsOn: "2027-06-12",
    label: "Du 6 au 12 juin 2027",
    status: "ouvert",
  },
  {
    id: "seville-2027-10-03",
    destinationId: "seville",
    startsOn: "2027-10-03",
    endsOn: "2027-10-09",
    label: "Du 3 au 9 octobre 2027",
    status: "ouvert",
  },
];

export function slotsForDestination(id: GlobalWeekDestinationId): GlobalWeekSlot[] {
  return globalWeekSlots2027
    .filter((slot) => slot.destinationId === id)
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn));
}

export function slotById(id: string): GlobalWeekSlot | undefined {
  return globalWeekSlots2027.find((slot) => slot.id === id);
}

export type CalendarCard = GlobalWeekEdition & {
  /** Une carte par créneau, pour garder l’ordre chronologique même si une ville revient. */
  cardKey: string;
  slots: GlobalWeekSlot[];
};

/**
 * Une carte par créneau, de la date la plus proche à la plus lointaine,
 * puis les destinations encore sans dates.
 */
export function calendarDestinations(): CalendarCard[] {
  const editions = new Map(globalWeeksEditions.map((edition) => [edition.id, edition]));
  const dated = [...globalWeekSlots2027]
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn))
    .map((slot) => {
      const edition = editions.get(slot.destinationId);
      if (!edition) throw new Error(`Destination inconnue : ${slot.destinationId}`);
      return { ...edition, cardKey: slot.id, slots: [slot] };
    });
  const pending = globalWeeksEditions
    .filter((edition) => !globalWeekSlots2027.some((slot) => slot.destinationId === edition.id))
    .map((edition) => ({ ...edition, cardKey: edition.id, slots: [] as GlobalWeekSlot[] }));
  return [...dated, ...pending];
}

export const globalWeeksOpcos = [
  "AFDAS",
  "AKTO",
  "Atlas",
  "Constructys",
  "OCAPIAT",
  "OPCO 2i",
  "OPCO des Entreprises de Proximité",
  "OPCO Mobilités",
  "OPCO Santé",
  "Je ne le trouve pas / je ne sais pas",
] as const;

export const globalWeeksFundingSentence = "Le séjour est financé selon le forfait de ton OPCO.";

export const globalWeeksPlaceConfirmation =
  "Ta place est confirmée quand le groupe est maintenu et que ton dossier avance.";

/**
 * Exemple Montréal. `remainingEuros` est le résultat exact du simulateur
 * individuel (8 jours, OPCO privé non identifié), sans le budget référent mobilité.
 * Depuis la relecture Uniformation (transport hors UE retiré de la moyenne),
 * le simulateur affiche 1 004 €. Les textes du site citent l'arrondi éditorial.
 */
export const globalWeeksFundingExample = {
  remainingEuros: 1004,
  editorialRemainingEuros: 1000,
  city: "Montréal",
  stay: "hébergement avec petits-déjeuners",
} as const;

export function fundingExamplePhrase(): string {
  const amount = new Intl.NumberFormat("fr-FR").format(globalWeeksFundingExample.editorialRemainingEuros);
  return `environ ${amount} € pour ${globalWeeksFundingExample.city}, ${globalWeeksFundingExample.stay}`;
}

/** Mention discrète, sans encadré. Une seule fois sur la page Global Weeks, et sous le résultat du simulateur public. */
export const fundingWatchNote =
  "Montants indicatifs d’après nos informations. Les référentiels publics figurent aussi sur les sites des OPCO.";

export const globalWeeksConsentText =
  "J’accepte qu’AMI Panorama enregistre mes coordonnées et les informations de mon projet (statut, école ou CFA, employeur, OPCO, destination et, le cas échéant, le résultat de l’estimation) pour étudier ma demande et me recontacter. Je peux écrire à info@amipanorama.com pour y accéder ou demander leur effacement.";

/**
 * Message financement de la landing.
 */
export const globalWeeksFunding = {
  badge: "Dates 2027",
  steps: [
    {
      title: "Tu choisis tes dates",
      text: "Un créneau ouvert, ou New York en attendant les dates. Tu peux postuler même si tu ne connais pas encore ton OPCO.",
    },
    {
      title: "Tu envoies ta candidature",
      text: "Le formulaire enregistre le créneau et si d’autres dates peuvent aussi te convenir.",
    },
    {
      title: "Ton CFA et ton employeur avancent avec toi",
      text: "Ils sont associés au dossier et à la convention de mobilité. AMI Panorama prépare les éléments avec toi.",
    },
    {
      title: "AMI Panorama monte le dossier avec toi",
      text: `Il peut rester un reste à charge, par exemple ${fundingExamplePhrase()}.`,
    },
  ],
  roles: [
    {
      title: "Qui peut financer",
      points: [
        "Ton OPCO, selon son forfait",
        "Ton CFA et ton référent mobilité, associés au dossier",
        "Ton employeur, qui peut compléter le reste à charge",
      ],
    },
    {
      title: "Ce que tu fais",
      points: [
        "Choisir un créneau ou signaler ton intérêt",
        "Envoyer ta candidature",
        "Échanger avec ton CFA, ton référent mobilité et ton employeur",
        "Compléter le dossier et les formalités de voyage",
      ],
    },
    {
      title: "Ce qu’AMI Panorama fait pour toi",
      points: [
        "Monter le dossier avec toi, sans le jargon",
        "Préparer un kit pour ton référent mobilité",
        "T’expliquer le reste à charge éventuel",
        "Centraliser les informations utiles avant le départ",
      ],
    },
  ],
  note: fundingWatchNote,
} as const;

export const globalWeeksFaq = [
  {
    question: "Est-ce que c’est financé ?",
    answer:
      `${globalWeeksFundingSentence} Il peut rester un reste à charge, par exemple ${fundingExamplePhrase()}. AMI Panorama monte le dossier avec toi.`,
  },
  {
    question: "Qui peut financer mon séjour ?",
    answer:
      "Ton OPCO, ton CFA et ton employeur. AMI Panorama monte le dossier avec toi.",
  },
  {
    question: "Qu’est-ce qu’AMI Panorama fait pour le financement ?",
    answer:
      "AMI Panorama monte le dossier avec toi et prépare le kit pour ton référent mobilité.",
  },
  {
    question: "Global Weeks, c’est quoi exactement ?",
    answer:
      "C’est une mobilité internationale organisée par AMI Panorama qui permet à des alternants de rejoindre une semaine de programme avec d’autres étudiants issus de différents établissements.",
  },
  {
    question: "Est-ce que je peux partir si mon école ne propose pas de voyage ?",
    answer:
      "Oui, c’est précisément l’objectif. Tu candidates individuellement, puis tu rejoins une cohorte. AMI Panorama monte le dossier avec toi, avec ton CFA et ton employeur.",
  },
  {
    question: "Est-ce que je pars seul(e) ?",
    answer:
      "Tu candidates individuellement, mais tu rejoins une cohorte d’alternants. Tu n’es pas isolé(e) pendant l’expérience.",
  },
  {
    question: "Est-ce que c’est un voyage touristique ?",
    answer:
      "Non. Le séjour repose sur un programme pédagogique et professionnel : formation, découverte d’écosystèmes, visites et activités collectives.",
  },
  {
    question: "Part-on sur une semaine de cours ou une semaine en entreprise ?",
    answer:
      "Le départ se fait généralement sur une semaine de cours, pour ne pas empiéter sur ton temps en entreprise. Sur place, tu suis une formation, qui peut aussi inclure des visites d’entreprises et des rencontres professionnelles.",
  },
  {
    question: "Est-ce que mon CFA doit être au courant ?",
    answer:
      "Oui. Le CFA et le référent mobilité avancent le dossier avec toi, notamment pour la convention de mobilité.",
  },
  {
    question: "Est-ce que mon employeur doit être d’accord ?",
    answer:
      "Oui. L’employeur est informé et peut compléter un reste à charge. AMI Panorama prépare les éléments du dossier avec toi.",
  },
  {
    question: "Comment savoir quel est mon OPCO ?",
    answer:
      "L’OPCO est généralement lié à ton employeur. Demande à ton service RH, ton manager ou ton référent mobilité. Tu peux commencer ta candidature même si tu ne le connais pas encore.",
  },
  {
    question: "Est-ce que je dois avancer des frais ?",
    answer:
      `Un reste à charge peut subsister, par exemple ${fundingExamplePhrase()}. AMI Panorama t’explique le montage avant le départ.`,
  },
  {
    question: "Est-ce que le vol est inclus ?",
    answer:
      "Le détail du transport est donné avec le dossier, quand le groupe est maintenu.",
  },
  {
    question: "Quand ma place est-elle confirmée ?",
    answer:
      globalWeeksPlaceConfirmation,
  },
  {
    question: "Que se passe-t-il si mon dossier n’est pas validé ?",
    answer:
      "On regarde avec toi une autre date, une liste d’attente ou un prochain format.",
  },
  {
    question: "Est-ce que je dois déjà avoir un passeport ou une pièce d’identité ?",
    answer:
      "Il faut pouvoir répondre aux formalités de la destination. AMI Panorama donne les informations utiles, et chaque participant prépare ses documents de voyage.",
  },
  {
    question: "Est-ce que je peux choisir ma destination ?",
    answer:
      "Oui. Tu postules sur un créneau de Séville, de Montréal ou de Londres, ou tu indiques ton intérêt pour New York en attendant les dates.",
  },
  {
    question: "Puis-je venir avec un ami ?",
    answer:
      "Chacun dépose son propre dossier. Tu peux signaler cette préférence à l’équipe.",
  },
];

