// Programmes pédagogiques des fiches destinations (public : écoles et CFA).
// Ajouter une destination = ajouter une entrée dans DESTINATION_PROGRAMS.
// Tout est indicatif : PROGRAM_NOTICE accompagne l'écran et la demande envoyée.
// Aucun lieu de cours, intervenant, entreprise ou organisme n'est nommé.
import { PEDAGOGY } from "./destinationPedagogy";

export interface ProgramModule {
  id: string;
  label: string;
  description: string;
  sector?: boolean;
}

export interface DestinationProgram {
  modules: ProgramModule[];
  /** Le certificat Halifax est proposé avec la masterclass. */
  halifax: boolean;
}

export const PROGRAM_NOTICE =
  "Programmes donnés sous réserve de disponibilité. Les lieux de cours sont à préciser ; les activités et visites sont confirmées plus près du départ et peuvent évoluer.";

export const HALIFAX_PRICE =
  "+20 € par participant, ou +15 € par participant dès 26 participants, hors coûts éligibles OPCO";

export const PRESETS = [
  { id: "classique", label: "Classique AMI Panorama", days: ["panorama", "panorama", "panorama", "monde-pro", "visite"] },
  { id: "immersion", label: "Immersion Panorama (5 jours)", days: ["panorama", "panorama", "panorama", "panorama", "panorama"] },
  { id: "english", label: "Business English & Monde pro", days: ["business-english", "business-english", "business-english", "monde-pro", "visite"] },
  { id: "negociation", label: "Commerce & Négociation", days: ["panorama", "panorama", "monde-pro", "masterclass", "visite"] },
] as const;

export type PresetId = (typeof PRESETS)[number]["id"] | "sur-mesure";

export const CUSTOM_LABEL = "Sur mesure";

export const presetLabel = (id: PresetId) =>
  PRESETS.find((p) => p.id === id)?.label ?? CUSTOM_LABEL;

interface LocalContext {
  panorama: string;
  english: string;
  visit: string;
  /** Découverte culturelle encadrée, si la destination la propose. */
  culture?: string;
  halifax?: boolean;
}

function sectorModules(city: string): ProgramModule[] {
  const slug = ["commerce", "gestion", "marketing", "international"];
  const tracks = PEDAGOGY[city] ?? [];
  const fromTracks: ProgramModule[] =
    tracks.length > 1
      ? tracks.map((t, i) => ({
          id: `secteur-${slug[i]}`,
          label: t.label,
          description: `${t.workshop} Visite envisagée : ${t.visit}`,
          sector: true,
        }))
      : [
          { id: "secteur-local", label: "Spécialité locale", description: `${tracks[0]?.workshop} Visite envisagée : ${tracks[0]?.visit}`, sector: true },
          { id: "secteur-commerce", label: "Commerce", description: "Atelier ou visite autour du parcours client, de la vente et de la distribution.", sector: true },
          { id: "secteur-gestion", label: "Gestion", description: "Atelier ou visite autour de l’organisation et du management d’équipe.", sector: true },
        ];
  return [
    ...fromTracks,
    { id: "secteur-hotellerie", label: "Hôtellerie & tourisme", description: "Atelier ou visite autour de l’accueil, du service et de l’expérience client.", sector: true },
    { id: "secteur-tech", label: "Tech & numérique", description: "Atelier ou visite autour des usages numériques et de l’innovation.", sector: true },
  ];
}

function program(city: string, local: LocalContext): DestinationProgram {
  const halifax = local.halifax ?? false;
  return {
    halifax,
    modules: [
      { id: "panorama", label: "Panorama social & économique", description: local.panorama },
      { id: "business-english", label: "Business English", description: local.english },
      { id: "monde-pro", label: "Monde professionnel & personal branding", description: "Atelier avec un intervenant de terrain : codes professionnels, présentation de soi, image en ligne." },
      {
        id: "masterclass",
        label: "Masterclass négociation",
        description: halifax
          ? "Préparer, argumenter et conclure à travers des mises en situation. Certificat Halifax en option payante."
          : "Préparer, argumenter et conclure à travers des mises en situation interculturelles.",
      },
      { id: "visite", label: "Visite professionnelle", description: local.visit },
      ...(local.culture ? [{ id: "culture", label: "Découverte culturelle encadrée", description: local.culture }] : []),
      ...sectorModules(city),
    ],
  };
}

export const DESTINATION_PROGRAMS: Record<string, DestinationProgram> = {
  "Montréal": program("Montréal", {
    panorama: "Cours et décryptage de l’économie et de la société au Québec et en Amérique du Nord.",
    english: "Cours d’anglais professionnel : réunions, e-mails, présentation en contexte nord-américain.",
    visit: "Découverte d’une entreprise montréalaise : activité, métiers, organisation.",
    halifax: true,
  }),
  "Séoul": program("Séoul", {
    panorama: "Cours business et interculturel : économie coréenne, codes professionnels, relations avec l’Europe.",
    english: "Anglais des affaires appliqué aux échanges avec l’Asie.",
    visit: "Découverte d’une entreprise ou d’un espace d’innovation à Séoul.",
    culture: "Palais, quartiers traditionnels et culture coréenne contemporaine, en groupe accompagné.",
  }),
  "Séville": program("Séville", {
    panorama: "Économie andalouse et espagnole : services, tourisme, agroalimentaire, codes professionnels.",
    english: "Anglais professionnel : accueil, vente et présentation.",
    visit: "Découverte d’une entreprise locale du secteur tertiaire.",
    culture: "Centre historique et culture andalouse, en groupe accompagné.",
  }),
  "Londres": program("Londres", {
    panorama: "Économie britannique, City, commerce et relations avec l’Europe.",
    english: "Anglais professionnel en contexte réel : réunions, e-mails, relation client.",
    visit: "Découverte d’une entreprise ou d’un lieu d’affaires londonien.",
    culture: "Musées et quartiers emblématiques, en groupe accompagné.",
  }),
  "New York": program("New York", {
    panorama: "Économie américaine et écosystème d’affaires new-yorkais.",
    english: "Anglais des affaires : pitch, réseau professionnel, entretien.",
    visit: "Découverte d’une entreprise ou d’un lieu d’affaires à New York.",
    culture: "Manhattan, Brooklyn et lieux culturels, en groupe accompagné.",
  }),
  "Malte": program("Malte", {
    panorama: "Économie maltaise : tourisme, services, ouverture méditerranéenne.",
    english: "Cours d’anglais professionnel : accueil, vente, services.",
    visit: "Découverte d’une entreprise locale de services.",
    culture: "La Valette, Mdina et patrimoine maltais, en groupe accompagné.",
  }),
  "Maroc": program("Maroc", {
    panorama: "Tissu économique marocain et échanges entre la France et le Maroc.",
    english: "Anglais professionnel pour les échanges internationaux.",
    visit: "Découverte d’une entreprise industrielle, de services ou artisanale.",
    culture: "Médinas, artisanat et architecture, en groupe accompagné.",
  }),
  "Berlin": program("Berlin", {
    panorama: "Économie allemande, entrepreneuriat et transition durable.",
    english: "Anglais professionnel en contexte startup et international.",
    visit: "Découverte d’une entreprise ou d’un espace entrepreneurial berlinois.",
    culture: "Lieux de mémoire et quartiers créatifs, en groupe accompagné.",
  }),
  "Rome": program("Rome", {
    panorama: "Économie italienne, savoir-faire et valorisation des marques.",
    english: "Anglais professionnel : accueil, vente et présentation.",
    visit: "Découverte d’une entreprise ou d’un atelier local.",
    culture: "Rome antique et quartiers historiques, en groupe accompagné.",
  }),
  "Miami": program("Miami", {
    panorama: "Économie des États-Unis et commerce entre les Amériques.",
    english: "Anglais des affaires en contexte multiculturel.",
    visit: "Découverte d’un campus ou d’une entreprise locale.",
    culture: "Quartiers et patrimoine de Miami, en groupe accompagné.",
  }),
  "Bucarest": program("Bucarest", {
    panorama: "Économie roumaine et transformations de l’Europe centrale.",
    english: "Anglais professionnel pour les métiers des services et du numérique.",
    visit: "Découverte d’une entreprise du numérique ou des services.",
    culture: "Centre historique et patrimoine, en groupe accompagné.",
  }),
  "Lisbonne": program("Lisbonne", {
    panorama: "Économie portugaise et écosystème entrepreneurial lisboète.",
    english: "Anglais professionnel : tourisme, tech et services.",
    visit: "Découverte d’une entreprise ou d’un incubateur lisboète.",
    culture: "Alfama, Belém et rives du Tage, en groupe accompagné.",
  }),
};

export const findModule = (config: DestinationProgram, id: string) =>
  config.modules.find((m) => m.id === id);

export const moduleTitle = (m: ProgramModule) =>
  m.sector ? `Atelier ou visite sectorielle : ${m.label}` : m.label;

/** Paramètres du lien « Demander ce programme ». */
export function requestHref(city: string, preset: PresetId, days: string[], certificate: boolean) {
  const q = new URLSearchParams({
    objet: "Demande de programme",
    destination: city,
    programme: preset,
    jours: days.join(","),
  });
  if (certificate) q.set("certificat", "1");
  return `/contact?${q}`;
}

/**
 * Message pré-rempli, reconstruit à partir d’identifiants connus uniquement :
 * un lien fabriqué à la main ne peut pas injecter de texte dans le formulaire.
 */
export function requestMessage(city: string, preset: string, jours: string, certificate: boolean): string {
  if (!Object.hasOwn(DESTINATION_PROGRAMS, city)) return "";
  const config = DESTINATION_PROGRAMS[city];
  const days = jours.split(",").map((id) => findModule(config, id));
  if (days.length !== 5 || days.some((d) => !d)) return "";
  const id = PRESETS.find((p) => p.id === preset)?.id ?? "sur-mesure";
  const withCertificate = certificate && config.halifax && days.some((d) => d!.id === "masterclass");
  return [
    `Bonjour, nous souhaitons recevoir une proposition pour ce programme à ${city}.`,
    "",
    `Formule : ${presetLabel(id)}`,
    ...days.map((d, i) => `Jour ${i + 1} : ${moduleTitle(d!)}`),
    ...(config.halifax
      ? [`Certificat Halifax : ${withCertificate ? `oui (${HALIFAX_PRICE})` : "non"}`]
      : []),
    "",
    PROGRAM_NOTICE,
  ].join("\n");
}
