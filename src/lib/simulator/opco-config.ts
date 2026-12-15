// ──────────────────────────────────────────────────────────────
// Simulateur de financement mobilité, CONFIG OPCO (source unique)
// Les montants reflètent les sources listées sous chaque OPCO et leur
// date de contrôle. « À confirmer » = ne pas présenter comme acquis.
// Le moteur ne doit jamais assimiler le prix AMI à une dépense éligible.
// ──────────────────────────────────────────────────────────────
import type { FundingRule, OpcoConfig } from "./types";

const checkedAt = "01/09/2026";
/** Relecture des pages officielles citées sous les règles modifiées ce jour-là. */
const recheckedAt = "08/12/2026";
const realMobilityCosts: FundingRule = {
  type: "composite",
  rules: [
    { type: "transportCoverage", mode: "real" },
    { type: "accommodationAllowance", perNight: 6 },
    { type: "mealAllowance", perMeal: 3, mealsPerDay: 2 },
  ],
};
/**
 * Repas 3 € × 2 et nuitée 6 €. Chiffres communs à plusieurs OPCO.
 * 8 jours / 7 nuits = 48 € + 42 € = 90 €.
 */
const mealsAndNights: FundingRule = {
  type: "composite",
  rules: [
    { type: "accommodationAllowance", perNight: 6 },
    { type: "mealAllowance", perMeal: 3, mealsPerDay: 2 },
  ],
};

export const OPCOS: OpcoConfig[] = [
  {
    id: "akto", label: "AKTO",
    referent: { type: "tieredByDays", dayBasis: "calendar", select: { param: "aktoTrainingLevel", default: "postBac", options: ["postBac", "bacOrBelow"] }, bands: [{ minDays: 0, maxDays: null, amounts: { postBac: 500, bacOrBelow: 600 } }] },
    apprenti: { type: "tieredByDays", dayBasis: "calendar", select: { param: "aktoFunding", default: "international_miseADisposition", options: ["euro_miseADisposition", "international_miseADisposition", "euro_miseEnVeille", "international_miseEnVeille"] }, bands: [{ minDays: 0, maxDays: null, amounts: { euro_miseADisposition: 1000, international_miseADisposition: 1500, euro_miseEnVeille: 1500, international_miseEnVeille: 2500 } }] },
    status: "validated",
    notes: "Une mobilité par alternant et par contrat ; convention signée et mobilité effective requises.",
    source: { label: "AKTO, mobilité internationale", url: "https://www.akto.fr/akto-soutient-la-mobilite-internationale-des-alternants/", checkedAt },
  },
  {
    id: "opco21", label: "OPCO 2i",
    referent: { type: "fixed", amount: 500 },
    apprenti: { type: "tieredByDays", dayBasis: "calendar", capByEligibleMobilityCost: true, bands: [{ minDays: 0, maxDays: 28, amounts: { default: 800 } }, { minDays: 29, maxDays: null, amounts: { default: 1600 } }] },
    status: "validated",
    notes: "Au réel, plafonné par alternant et contrat ; cas particulier IEG à gérer hors simulateur.",
    source: { label: "OPCO 2i, fiche pratique CFA", url: "https://www.opco2i.fr/la-mobilite-internationale-un-levier-dattractivite-pour-les-formations-industrielles/", checkedAt },
  },
  {
    id: "atlas", label: "ATLAS",
    referent: { type: "fixed", amount: 500 },
    status: "validated",
    notes: "Contrats conclus dès le 01/04/2026. Minimum 15 jours calendaires ; convention de mobilité à transmettre avant le départ. En dessous de 15 jours, le forfait alternant de cette règle est 0 €. Le forfait référent de 500 € reste un budget d’école, hors calcul personnel.",
    source: { label: "Atlas, mobilité internationale", url: "https://www.opco-atlas.fr/mobilite-europeenne-internationale-alternants.html", checkedAt: recheckedAt },
    apprenti: { type: "tieredByDays", dayBasis: "calendar", select: { param: "atlasContractMode", default: "miseADisposition", options: ["miseADisposition", "miseEnVeille"] }, bands: [
      { minDays: 0, maxDays: 14, amounts: { miseADisposition: 0, miseEnVeille: 0 } },
      { minDays: 15, maxDays: 30, amounts: { miseADisposition: 1000, miseEnVeille: 1500 } },
      { minDays: 31, maxDays: null, amounts: { miseADisposition: 1800, miseEnVeille: 2500 } },
    ] },
  },
  {
    id: "opcommerce", label: "OPCOMMERCE",
    referent: { type: "fixed", amount: 500 }, apprenti: { type: "fixed", amount: 0 }, status: "validated",
    notes: "Forfait CFA de 500 € en cas de mobilité internationale. Il finance l’organisation et l’accompagnement, pas un montant à reverser automatiquement à l’apprenti.",
    // L’ancienne URL PDF (…/conditons-generales-gestion.pdf, faute de frappe) ne répond plus.
    // Page officielle consultée le 08/12/2026. Le forfait de 500 € reste celui du CFA, pas un montant personnel.
    source: { label: "L’Opcommerce, conditions générales de gestion et critères de prise en charge", url: "https://www.lopcommerce.com/conditions-generales-de-gestion-et-criteres-de-prise-en-charge/", checkedAt: recheckedAt },
  },
  {
    id: "ep", label: "OPCO EP (Entreprises de Proximité)",
    referent: { type: "fixed", amount: 500 },
    apprenti: { type: "weeklyAllowance", basis: "daysStarted", select: { param: "epContractMode", default: "miseADisposition", options: ["miseADisposition", "miseEnVeille"] }, perWeek: { miseADisposition: 500, miseEnVeille: 300 }, cap: { miseADisposition: 2000, miseEnVeille: 3000 } },
    status: "validated",
    notes: "Forfait par semaine entamée, publié sur la page mobilité d’OPCO EP et stable : 500 € par semaine, plafonné à 2 000 €, lorsque le salaire est maintenu (mise à disposition) ; 300 € par semaine, plafonné à 3 000 €, lorsque le contrat est suspendu (mise en veille). Cette règle s’applique à toutes les mobilités. Il n’y a pas de seuil de 4 semaines.",
    source: { label: "OPCO EP, fiche mobilité, mars 2026", url: "https://www.opcoep.fr/ressources/centre-ressources/fiche/Fiche-mobilite-europeenne-internationale-opcoep.pdf", checkedAt: recheckedAt },
  },
  {
    id: "afdas", label: "AFDAS",
    referent: {
      type: "tieredByDays", dayBasis: "calendar",
      select: { param: "afdasTrainingLevel", default: "postBac", options: ["postBac", "bacOrBelow"] },
      bands: [
        { minDays: 0, maxDays: 27, amounts: { postBac: 400, bacOrBelow: 440 } },
        { minDays: 28, maxDays: 182, amounts: { postBac: 500, bacOrBelow: 550 } },
        { minDays: 183, maxDays: null, amounts: { postBac: 600, bacOrBelow: 660 } },
      ],
    },
    apprenti: {
      type: "tieredByDays", dayBasis: "calendar",
      select: { param: "destinationZone", default: "international", options: ["europe", "international"] },
      bands: [
        { minDays: 0, maxDays: 28, amounts: { europe: 1000, international: 1500 } },
        { minDays: 29, maxDays: null, amounts: { europe: 2000, international: 2500 } },
      ],
    },
    status: "validated",
    notes: "Forfait par contrat : Europe élargie 1 000 € HT jusqu’à 4 semaines, puis 2 000 € HT ; autres pays 1 500 € HT, puis 2 500 € HT. Référent mobilité : 400 €, 500 € ou 600 € selon la durée, majoré de 10 % pour Bac et infra.",
    source: { label: "AFDAS, critères de financement du contrat d’apprentissage", url: "https://www.afdas.com/entreprise/financer-vos-actions-de-formation/choisir-le-bon-financement/le-contrat-dapprentissage-criteres-de-financement.html", checkedAt },
  },
  {
    id: "constructys", label: "CONSTRUCTYS",
    referent: { type: "fixed", amount: 500 }, apprenti: { type: "composite", rules: realMobilityCosts.type === "composite" ? realMobilityCosts.rules : [], cap: 1180 }, status: "validated",
    notes: "Plafond 1 180 € : dépenses exposées par le CFA, programme de formation et convention spécifique requis.",
    source: { label: "Constructys, critères CFA", url: "https://www.constructys.fr/cfa-informations-criteres-de-prise-en-charge-financiere-et-modalites-de-facturation-des-contrats-dapprentissage/", checkedAt },
  },
  {
    id: "ocapiat", label: "OCAPIAT",
    referent: { type: "fixed", amount: 500 }, apprenti: realMobilityCosts, status: "validated",
    notes: "Au réel sur dépenses supportées par le CFA ; un A/R par stagiaire. Prévision à inscrire dans la convention, justificatifs à conserver.",
    source: { label: "OCAPIAT, FAQ organisme", url: "https://capverslalternance.ocapiat.fr/faq-organisme/", checkedAt },
  },
  {
    id: "opco_mobilites", label: "OPCO MOBILITÉS",
    referent: { type: "fixed", amount: 500 },
    apprenti: { type: "realCostCapped", cap: { europe: 1500, international: 2000 }, select: { param: "destinationZone", default: "international", options: ["europe", "international"] } }, status: "validated",
    notes: "Règle des contrats conclus à compter du 1er janvier 2026 : forfait référent obligatoire de 500 € HT (budget d’école, hors calcul personnel), puis frais de transport, hébergement et restauration supportés par le CFA, plafonnés à 1 500 € HT en Europe et 2 000 € HT hors Europe. Cette règle ne s’applique pas à un contrat signé en 2025.",
    source: { label: "OPCO Mobilités, modalités 2026 pour les contrats conclus à compter du 1er janvier 2026", url: "https://www.opcomobilites.fr/financer-un-contrat-dapprentissage-autres-conventions-collectives-ou-sans-convention-collective-drom/", checkedAt: recheckedAt },
  },
  {
    id: "cnfpt", label: "CNFPT",
    referent: { type: "fixed", amount: 0 }, apprenti: { type: "fixed", amount: 0 }, status: "to_confirm",
    // Règlement CNFPT de juin 2022, toujours publié : les frais annexes, dont la mobilité
    // internationale, sont exclus du financement du coût de formation. Aucun barème
    // mobilité chiffré n’est publié. On reste à 0 €, sans moyenne des OPCO privés.
    // Aides régionales ou Erasmus+ : à vérifier, non chiffrées ici.
    notes: "Secteur public. Le règlement financier du CNFPT exclut les frais de mobilité internationale du financement du coût de formation. Aucune aide personnelle n’est ajoutée. Aides régionales ou Erasmus+ : à vérifier.",
    source: { label: "CNFPT, règlement des modalités financières de l’apprentissage, juin 2022", url: "https://www.cnfpt.fr/sites/default/files/reglement_fixant_modalites_financieres_cnfpt.pdf", checkedAt: recheckedAt },
  },
  {
    id: "uniformation", label: "UNIFORMATION",
    referent: { type: "fixed", amount: 500 },
    // Page « frais annexes » mise à jour le 16/11/2026 : repas 3 € (2 max/jour), nuitée 6 €,
    // et déplacement renvoyé au paragraphe qui exclut le transport hors Union européenne.
    // `euTransport=yes` est posé seulement pour une destination dans l’UE (Londres = hors UE).
    apprenti: {
      type: "composite",
      rules: [
        { type: "transportCoverage", mode: "real", requiresSelection: { param: "euTransport", equals: "yes" } },
        { type: "accommodationAllowance", perNight: 6 },
        { type: "mealAllowance", perMeal: 3, mealsPerDay: 2 },
      ],
    },
    status: "validated",
    notes: "Repas et hébergement au forfait alternance. Le transport n’est retenu que dans l’Union européenne. Hors UE (Montréal, New York, Londres, etc.) : repas + nuitées seulement, environ 90 € pour 8 jours / 7 nuits.",
    source: { label: "Uniformation, coûts pédagogiques et frais annexes, mis à jour le 16/11/2026", url: "https://www.uniformation.fr/entreprise/financements/frais-annexes", checkedAt: recheckedAt },
  },
  {
    id: "opco_sante", label: "OPCO SANTÉ",
    referent: { type: "fixed", amount: 500 },
    // Synthèse hors branche de mai 2026 : repas 3 €, nuitée 6 €, et transport en commun au réel
    // seulement si le CFA expose la dépense. Le billet du catalogue n’est pas une facture CFA :
    // il n’est pas ajouté. Le remboursement réel du transport reste à vérifier, non chiffré ici.
    apprenti: mealsAndNights,
    status: "to_confirm",
    notes: "Repas 3 € et nuitées 6 € (environ 90 € pour 8 jours / 7 nuits). Le transport au réel, lorsque le CFA le supporte, est mentionné par la synthèse de mai 2026 mais n’est pas chiffré dans ce calcul. À vérifier.",
    source: { label: "OPCO Santé, synthèse hors branche, mai 2026", url: "https://www.opco-sante.fr/app/uploads/2026/05/opco0277_synthese-des-prise-en-charge-hors-branche_pdf_site.pdf", checkedAt: recheckedAt },
  },
];

export const OPCO_BY_ID: Record<string, OpcoConfig> = Object.fromEntries(OPCOS.map((o) => [o.id, o]));

/**
 * Barèmes conservés pour les contrats conclus avant une évolution officielle.
 * Ils ne sont pas proposés comme OPCO séparés dans l'interface : le simulateur
 * les applique uniquement à la part historique indiquée dans les paramètres.
 */
export const LEGACY_OPCOS = {
  atlasBeforeApril2026: {
    id: "atlas_before_202604",
    label: "ATLAS · contrats signés avant le 1er avril 2026",
    referent: { type: "fixed", amount: 500 },
    apprenti: {
      type: "tieredByDays",
      dayBasis: "calendar",
      select: { param: "atlasContractMode", default: "miseADisposition", options: ["miseADisposition", "miseEnVeille"] },
      bands: [{ minDays: 0, maxDays: null, amounts: { miseADisposition: 1800, miseEnVeille: 2500 } }],
    },
    status: "validated",
    // La page mobilité (consultée le 08/12/2026) décrit la règle à compter du 01/04/2026
    // et dit que les modalités évoluent à cette date, sans republier l’ancien forfait.
    // 1 800 € / 2 500 € : page contrat de professionnalisation Atlas, toujours en ligne
    // le 08/12/2026, et tableau comparatif du 18/10/2024. À vérifier si un barème
    // apprentissage antérieur différent a existé. On conserve ces plafonds, déjà modélisés.
    notes: "Barème antérieur au 1er avril 2026 : jusqu’à 1 800 € (salaire maintenu) ou 2 500 € (contrat suspendu), sans minimum de 15 jours. Plafonds à vérifier sur une republication apprentissage : la page mobilité actuelle ne les redonne pas.",
    source: { label: "Atlas, contrat de professionnalisation (plafonds 1 800 € / 2 500 €) et page mobilité (changement au 01/04/2026)", url: "https://www.opco-atlas.fr/entreprise/contrat-professionnalisation.html", checkedAt: recheckedAt },
  },
  opcoMobilitesBefore2026: {
    id: "opco_mobilites_before_202601",
    label: "OPCO Mobilités · contrats signés avant le 1er janvier 2026",
    referent: {
      type: "tieredByDays",
      dayBasis: "calendar",
      select: { param: "destinationZone", default: "international", options: ["europe", "international"] },
      bands: [{ minDays: 0, maxDays: null, amounts: { europe: 1200, international: 1500 } }],
    },
    apprenti: { type: "fixed", amount: 0 },
    status: "validated",
    // La page officielle 2026 limite explicitement la règle « au réel » aux contrats conclus
    // à compter du 1er janvier 2026. Elle ne republie pas le forfait antérieur.
    // Le calcul personnel reste à 0 € (le forfait allait au CFA). Les 1 200 € / 1 500 €
    // du forfait référent historique sont conservés tels quels et à vérifier.
    notes: "Contrat signé avant le 1er janvier 2026 : la règle 2026 au réel ne s’applique pas. Aucun montant personnel n’est ajouté. Le forfait CFA historique (1 200 € Europe, 1 500 € international) est conservé côté référent et à vérifier : la page 2026 ne le republie pas.",
    source: { label: "OPCO Mobilités, modalités 2026 réservées aux contrats conclus à compter du 1er janvier 2026", url: "https://www.opcomobilites.fr/financer-un-contrat-dapprentissage-autres-conventions-collectives-ou-sans-convention-collective-drom/", checkedAt: recheckedAt },
  },
} satisfies Record<string, OpcoConfig>;

export const SIMULATION_OPCO_BY_ID: Record<string, OpcoConfig> = {
  ...OPCO_BY_ID,
  ...Object.fromEntries(Object.values(LEGACY_OPCOS).map((o) => [o.id, o])),
};

export const COST_DEFAULTS = { programmeBase: 989, programmePerExtraNight: 60, referenceNights: 7, transportDefault: 250, keptPerAccompagnant: 1750 };
export function programmeCostForNights(nights: number): number { return COST_DEFAULTS.programmeBase + Math.max(0, nights - COST_DEFAULTS.referenceNights) * COST_DEFAULTS.programmePerExtraNight; }

/**
 * Option ajoutée au prix du programme AMI, jamais aux dépenses éligibles OPCO.
 * Le moteur met le programme dans le coût du séjour (programme + transport) et
 * laisse les dépenses éligibles à transport + hébergement + repas + autres frais.
 * Les forfaits (AKTO, OPCO EP, AFDAS, ATLAS, L’Opcommerce) ne lisent pas ce prix.
 * Les remboursements au réel (OPCO Mobilités, OPCO 2i, Constructys, OCAPIAT,
 * Uniformation, OPCO Santé) lisent les dépenses éligibles, donc pas cette option.
 * Elle augmente seulement le coût du séjour et l’écart avant budget mobilité.
 */
export type DestinationAddon = {
  id: string;
  label: string;
  /** Prix par participant jusqu'à `aboveCount` participants compris. */
  amount: number;
  /** Prix par participant au-delà de `aboveCount`. */
  amountAbove: number;
  aboveCount: number;
};

export const HALIFAX_MASTERCLASS_LABEL = "Masterclass de négociation Halifax Consulting (certificat Halifax, à valoriser sur LinkedIn)";

export type DestinationTariff = {
  programme: number;
  billets: number;
  zone: "europe" | "international";
  /** True seulement dans l’Union européenne. Londres est en zone Europe du catalogue, mais hors UE. */
  eu: boolean;
  /** Option proposée pour cette destination seulement. Absente : pas d’option. */
  addon?: DestinationAddon;
};

/**
 * `programme` est le séjour AMI (hébergement et programme), sans le billet.
 * `billets` est le seul transport aller-retour par personne, au départ de Paris.
 * Un devis saisi remplace `billets` et n’est pas ajouté au programme : pas de double compte.
 * Les règles qui lisent le coût de transport (Uniformation dans l’UE, OCAPIAT, Constructys,
 * OPCO 2i et OPCO Mobilités 2026 via les dépenses éligibles) reçoivent ce montant.
 * Les forfaits AKTO, AFDAS, OPCO EP, ATLAS et L’Opcommerce, ainsi qu’OPCO Santé
 * (repas et nuitées) et Uniformation hors UE, ne reçoivent pas le billet en plus.
 *
 * Budgets milieu de gamme, réservation anticipée, avec un bagage quand le tarif nu ne l’inclut pas.
 * Sous un départ en pointe ou de dernière minute. Repères lus en décembre 2026 :
 * - Séville 250 € et Montréal 650 € : ancres du simulateur.
 *   FlyDown, moyenne sans bagage, Séville ~116 € (14/12/2026) : https://getflydown.com/fr/prices-from/paris
 *   Algofly, Montréal « prix moyen » 548 € : https://www.algofly.fr/statistiques/connaitre-le-bon-prix-pour-un-billet-d-avion.php
 * - Londres, médiane Tarmako 102 € (172 dates) : https://tarmako.com/en/flights/ → budget 180 €
 * - Rome, médiane Tarmako 178 € → 220 €. Berlin, médiane Tarmako 182 € → 200 €
 * - Malte, moyenne FlyDown ~145 € sans bagage → 220 €
 * - Marrakech, médiane Tarmako 177 € et Algofly « prix moyen » 180 € → 220 €
 * New York, Miami et Séoul retiennent un tarif de groupe, au-dessus du billet individuel.
 * - New York, tarif de groupe 750 € (médiane individuelle Tarmako 546 €, bagage long-courrier souvent inclus)
 * - Miami, tarif de groupe 750 € (habituel individuel Skyquest depuis Paris 414 €, 12/12/2026 : https://skyquest.fr/guides/bon-prix-billet-avion)
 * - Séoul, tarif de groupe 1 000 € (habituel individuel Skyquest depuis Paris 592 €)
 * - Milan, tarif de groupe estimé 200 €, comparable à Rome.
 */
export const DESTINATION_TARIFFS: Record<string, DestinationTariff> = {
  "Montréal": {
    programme: 1059,
    billets: 650,
    zone: "international",
    eu: false,
    addon: { id: "halifax-masterclass", label: HALIFAX_MASTERCLASS_LABEL, amount: 20, amountAbove: 15, aboveCount: 25 },
  },
  "Séville": { programme: 989, billets: 250, zone: "europe", eu: true },
  "Londres": { programme: 1389, billets: 180, zone: "europe", eu: false },
  "Rome": { programme: 989, billets: 220, zone: "europe", eu: true },
  "Milan": { programme: 1229, billets: 200, zone: "europe", eu: true },
  "New York": { programme: 1489, billets: 750, zone: "international", eu: false },
  "Miami": { programme: 1389, billets: 750, zone: "international", eu: false },
  "Séoul": { programme: 1489, billets: 1000, zone: "international", eu: false },
  "Malte": { programme: 1189, billets: 220, zone: "europe", eu: true },
  "Maroc": { programme: 1089, billets: 220, zone: "international", eu: false },
  "Berlin": { programme: 1389, billets: 200, zone: "europe", eu: true },
};
export const DESTINATION_NAMES = Object.keys(DESTINATION_TARIFFS);
export function programmeForDestination(name: string, nights: number): number { const base = DESTINATION_TARIFFS[name]?.programme ?? COST_DEFAULTS.programmeBase; return base + Math.max(0, nights - COST_DEFAULTS.referenceNights) * COST_DEFAULTS.programmePerExtraNight; }

/** Prix de l’option de la destination, ou 0 si elle n’existe pas ou n’est pas retenue. */
export function destinationAddonAmount(destination: string, enabled: boolean, participants: number): { label: string; amount: number } | null {
  if (!enabled) return null;
  const addon = DESTINATION_TARIFFS[destination]?.addon;
  if (!addon) return null;
  const amount = participants > addon.aboveCount ? addon.amountAbove : addon.amount;
  return { label: addon.label, amount };
}

export const OPCO_SECTORS: Record<string, string> = {
  akto: "Services à forte intensité de main-d'œuvre (propreté, sécurité, restauration, intérim).", opco21: "Industrie (interindustriel).", atlas: "Assurance, banque, finance et conseil.", opcommerce: "Commerce et distribution.", ep: "Entreprises de proximité.", afdas: "Culture, médias, communication, loisirs et sport.", constructys: "Bâtiment et travaux publics.", ocapiat: "Agriculture, agroalimentaire et pêche.", opco_mobilites: "Transport, logistique, automobile et tourisme.", cnfpt: "Fonction publique territoriale.", uniformation: "Cohésion sociale, associatif et ESS.", opco_sante: "Sanitaire, social et médico-social privé.",
};

export type FundingExplanationInput = {
  calendarDays: number;
  destinationZone: "europe" | "international";
  aktoContractMode: "miseADisposition" | "miseEnVeille";
  aktoTrainingLevel: "postBac" | "bacOrBelow";
  afdasTrainingLevel: "postBac" | "bacOrBelow";
  atlasContractMode: "miseADisposition" | "miseEnVeille";
  epContractMode: "miseADisposition" | "miseEnVeille";
  /** Destination dans l’Union européenne. Distinct de la zone catalogue « europe » (Londres est hors UE). */
  inEuropeanUnion?: boolean;
  amount: number;
};

/** Texte destiné au CFA : jamais de formule interne ou de code de moteur. */
export function explainFunding(id: string, input: FundingExplanationInput): { how: string; condition: string } {
  const euro = input.destinationZone === "europe";
  const modeLabel = input.aktoContractMode === "miseADisposition" ? "mise à disposition" : "mise en veille";
  const atlasModeLabel = input.atlasContractMode === "miseADisposition" ? "mise à disposition" : "mise en veille";
  const epModeLabel = input.epContractMode === "miseADisposition" ? "mise à disposition" : "mise en veille";
  const amount = `${Math.round(input.amount).toLocaleString("fr-FR")} €`;

  switch (id) {
    case "akto":
      return { how: `AKTO prévoit un forfait de ${amount} par alternant pour cette destination et une convention de ${modeLabel}.`, condition: `À vérifier : convention signée, mobilité effectivement réalisée et une mobilité maximum par alternant/contrat. Le forfait référent est de ${input.aktoTrainingLevel === "bacOrBelow" ? "600" : "500"} € par alternant.` };
    case "opco21":
      return { how: `OPCO 2i rembourse les frais de mobilité réellement supportés par le CFA, dans la limite de ${amount} par alternant dans cette simulation.`, condition: input.calendarDays <= 28 ? "Le plafond est de 800 € pour une mobilité courte. Le montant ne peut jamais dépasser les dépenses éligibles et justifiées." : "Le plafond est de 1 600 € pour une mobilité longue. Le montant ne peut jamais dépasser les dépenses éligibles et justifiées." };
    case "atlas":
      if (input.calendarDays < 15) return { how: "ATLAS ne prévoit pas de financement apprenti pour ce format : la mobilité doit durer au minimum 15 jours calendaires.", condition: "Le forfait référent mobilité de 500 € par alternant reste à traiter selon le dossier. Une convention signée est nécessaire avant le départ." };
      return { how: `ATLAS prévoit un forfait de ${amount} par alternant pour une mobilité de ${input.calendarDays} jours en ${atlasModeLabel}.`, condition: "Le contrat doit relever des règles applicables depuis le 1er avril 2026 ; convention de mobilité et justificatifs à conserver." };
    case "atlas_before_202604":
      return { how: `ATLAS prévoit le barème antérieur de ${amount} par alternant en ${atlasModeLabel}.`, condition: "Cette ligne concerne uniquement les contrats signés avant le 1er avril 2026. Le minimum de 15 jours des règles 2026 ne lui est pas appliqué." };
    case "opcommerce":
      return { how: "L’Opcommerce ne verse pas ici d’aide directement destinée à réduire le prix du séjour de l’apprenti.", condition: "Un forfait CFA de 500 € par mobilité internationale est comptabilisé séparément pour l’organisation et l’accompagnement." };
    case "ep":
      return { how: `OPCO EP fonctionne par forfait hebdomadaire : l’estimation est de ${amount} par alternant pour une ${epModeLabel}.`, condition: `Toute semaine commencée compte. Le plafond dépend de la convention : 2 000 € en mise à disposition, 3 000 € en mise en veille.` };
    case "afdas":
      return {
        how: `AFDAS prévoit un forfait de ${amount} par alternant pour cette mobilité ${euro ? "en Europe élargie" : "hors Europe"}.`,
        condition: `Le forfait référent est de ${input.afdasTrainingLevel === "bacOrBelow" ? "majoré de 10 % pour le niveau Bac ou infra. " : "calculé au barème post-bac. "}La mobilité doit figurer au programme de formation, faire l’objet d’une convention spécifique et les justificatifs doivent être conservés.`,
      };
    case "constructys":
      return { how: `Constructys rembourse les dépenses de mobilité réellement supportées par le CFA, jusqu’à ${amount} par alternant dans cette simulation.`, condition: "Le plafond est de 1 180 € et couvre notamment le voyage, l’hébergement et les repas, sous réserve d’un programme de formation et d’une convention spécifique." };
    case "ocapiat":
      return { how: `OCAPIAT rembourse les dépenses réellement supportées par le CFA ; l’estimation affichée est de ${amount} par alternant.`, condition: "Prévoir les dépenses dans la convention, conserver les factures et vérifier le transport autorisé. Le forfait référent est de 500 € par alternant." };
    case "opco_mobilites":
      return { how: `OPCO Mobilités rembourse les frais de transport, d’hébergement et de restauration supportés par le CFA, jusqu’à ${amount} par alternant.`, condition: `Plafond appliqué : ${euro ? "1 500 € HT en Europe" : "2 000 € HT à l’international"}. Une mobilité par alternant et par contrat ; convention signée requise.` };
    case "opco_mobilites_before_202601":
      return { how: `Pour ces contrats, le forfait de mobilité est intégré au financement CFA, et non affiché comme un financement apprenti distinct.`, condition: `Cette ligne concerne uniquement les contrats signés avant le 1er janvier 2026 : ${euro ? "1 200 € en Europe" : "1 500 € à l’international"} sont comptés dans le forfait référent.` };
    case "cnfpt":
      return { how: "Aucun financement n’est calculé : le CNFPT n’est pas un OPCO dans ce simulateur.", condition: "Le projet doit être étudié via les dispositifs propres à la fonction publique territoriale." };
    case "uniformation": {
      const inEu = input.inEuropeanUnion === true;
      return { how: `Uniformation : repas, hébergement${inEu ? " et transport dans l’Union européenne" : ""}. Estimation affichée : ${amount} par alternant.`, condition: inEu ? "Le transport est retenu pour une destination dans l’Union européenne. Les dépenses sont à chiffrer dans la convention initiale. Le forfait référent est de 500 € par contrat, hors calcul personnel." : "Hors Union européenne, le transport n’est pas ajouté (page frais annexes du 16/11/2026). Restent les repas et les nuitées. Le forfait référent est de 500 € par contrat, hors calcul personnel." };
    }
    case "opco_sante":
      return { how: `OPCO Santé : repas et nuitées. Estimation affichée : ${amount} par alternant.`, condition: "Le transport au réel, si le CFA le supporte, est cité par la synthèse de mai 2026. Il n’est pas chiffré ici. À vérifier." };
    default:
      return { how: `Estimation affichée : ${amount} par alternant.`, condition: "Les modalités de prise en charge doivent être confirmées avec l’OPCO." };
  }
}
