import { fundingExamplePhrase, fundingWatchNote } from "@/data/globalWeeks";
import {
  GROUP_REFERENT_CHOICES,
  applyReferentPolicy,
  describePublicReferent,
  type GroupReferentChoice,
} from "@/lib/global-weeks/group-referent";
import { DESTINATION_NAMES, DESTINATION_TARIFFS, OPCOS, OPCO_SECTORS } from "@/lib/simulator/opco-config";
import {
  INITIAL_GUIDED_ANSWERS,
  buildGuidedOutcome,
  type ContractMode,
  type GuidedAnswers,
} from "@/lib/simulator/guided";

export type { GroupReferentChoice } from "@/lib/global-weeks/group-referent";
export { GROUP_REFERENT_CHOICES, stepCompanionCount } from "@/lib/global-weeks/group-referent";

export const PUBLIC_DURATION_DAYS = [7, 8, 14, 15, 21, 30] as const;
export const DEFAULT_PUBLIC_DURATION_DAYS = 8;
export const PUBLIC_MIN_DAYS = 2;
export const PUBLIC_MAX_DAYS = 60;

/** Destinations du catalogue, pas seulement les quatre éditions Global Weeks. */
export const PUBLIC_DESTINATIONS = DESTINATION_NAMES.map((city) => ({
  city,
  zone: DESTINATION_TARIFFS[city].zone,
  eu: DESTINATION_TARIFFS[city].eu,
  /** Transport aller-retour par personne, tarif moyen du catalogue. */
  transport: DESTINATION_TARIFFS[city].billets,
}));

export const PUBLIC_OPCOS = OPCOS.filter((opco) => opco.id !== "cnfpt").map((opco) => ({
  id: opco.id,
  label: opco.label,
  sector: OPCO_SECTORS[opco.id] ?? "",
}));

export const PUBLIC_SECTOR_OPCO = {
  id: "cnfpt",
  label: "Secteur public (CNFPT)",
  sector: OPCO_SECTORS.cnfpt ?? "Fonction publique territoriale.",
};

export const OPCO_FINDER_URL = "https://quel-est-mon-opco.francecompetences.fr/";

export const SIMULATOR_INTRO =
  "Une mobilité, c’est une période de ton alternance passée dans un autre pays, en entreprise ou en formation. Une aide existe pour ce séjour. D’après nos informations, elle vient le plus souvent de l’OPCO de ton entreprise. AMI Panorama monte le dossier avec toi.";

export const FUNDED_TITLE = "Ton séjour est financé en grande partie*";
export const FUNDED_FOOTNOTE = "*Dans la majorité des cas, par l’OPCO de ton entreprise.";

export type MobilityMode = "individuel" | "groupe";
export type PublicStatus = "alternant" | "etudiant";
export type ContractDateBucket = "before_april_2026" | "from_april_2026" | "signed_2025" | "from_january_2026";
export type ContractStatus = "salaire_maintenu" | "contrat_suspendu" | "inconnu";

export type PublicEstimateInput = {
  mode: MobilityMode;
  status: PublicStatus;
  destination: string;
  days: number;
  /** null = OPCO privé pas encore identifié. "cnfpt" = secteur public. Ignoré pour un étudiant. */
  opcoId: string | null;
  participants: number;
  contractDate?: ContractDateBucket | null;
  contractStatus?: ContractStatus | null;
  /**
   * Devis aller-retour par personne. Absent ou null : tarif moyen du catalogue (`billets`).
   * Le programme AMI n’inclut pas ce billet.
   */
  transportPerPerson?: number | null;
};

export type PublicEstimate = {
  mode: MobilityMode;
  status: PublicStatus;
  destination: string;
  days: number;
  participants: number;
  opcoLabel: string | null;
  contractDate: ContractDateBucket | null;
  contractStatus: ContractStatus | null;
  stayEuros: number;
  /** Transport aller-retour par personne retenu dans le prix du séjour. */
  transportEuros: number;
  /** true si le montant vient d’un devis saisi. */
  transportQuoted: boolean;
  /** Financement apprenti retenu pour le calcul. null pour un étudiant. */
  apprenticeEuros: number | null;
  /** Montant de financement affiché, égal au financement apprenti. null pour un étudiant. */
  fundingEuros: number | null;
  remainderEuros: number;
  /**
   * Mention informative affichée à côté du résultat, hors financement et hors reste à charge.
   * null pour un étudiant : ce budget concerne l’alternance.
   */
  referentNote: string | null;
  title: string;
  /** Présente seulement avec FUNDED_TITLE. */
  footnote: string | null;
  text: string;
  watchNote: string;
};

/** Mention hors calcul. Le budget est versé à l’école ou au CFA, pas à l’apprenti. */
export const REFERENT_MOBILITY_NOTE =
  "D’après nos informations, l’OPCO a un budget pour accompagner ton école. Ton école peut aussi t’aider avec jusqu’à environ 500 €. Ce montant n’est pas inclus dans ce calcul.";

export type GroupLineInput = {
  opcoId: string | null;
  count: number;
  contractDate?: ContractDateBucket | null;
  contractStatus?: ContractStatus | null;
};

export type GroupLineEstimate = {
  opcoId: string | null;
  label: string;
  count: number;
  fundingPerPersonEuros: number;
  fundingTotalEuros: number;
  remainderPerPersonEuros: number;
  remainderTotalEuros: number;
  /** Forfait référent par apprenti, hors calcul individuel. */
  referentPerPersonEuros: number;
  referentToConfirm: boolean;
  referentCaution: string | null;
};

export type GroupEstimate = {
  destination: string;
  days: number;
  apprentices: number;
  stayPerPersonEuros: number;
  totalStayEuros: number;
  totalFundingEuros: number;
  transportPerPersonEuros: number;
  transportQuoted: boolean;
  /** Reste à charge du groupe après le choix de l'établissement. Égal au reste avant réinjection quand le choix est « keep ». */
  totalRemainderEuros: number;
  lines: GroupLineEstimate[];
  referentNote: string;
  title: string;
  footnote: string | null;
  text: string;
  referentChoice: GroupReferentChoice;
  referentChoiceLabel: string;
  companions: number;
  referentFeesTotalEuros: number;
  reinjectedEuros: number;
  unusedReferentEuros: number;
  companionCostPerPersonEuros: number;
  companionCostTotalEuros: number;
  companionsCoveredEuros: number;
  remainingCompanionEuros: number;
  averageRemainderEuros: number;
  referentCautions: string[];
};

const DATE_LABEL: Record<ContractDateBucket, string> = {
  before_april_2026: "avant le 1er avril 2026",
  from_april_2026: "à partir du 1er avril 2026",
  signed_2025: "signé en 2025",
  from_january_2026: "à partir du 1er janvier 2026",
};

const STATUS_LABEL: Record<ContractStatus, string> = {
  salaire_maintenu: "salaire maintenu pendant le séjour",
  contrat_suspendu: "contrat suspendu pendant le séjour",
  inconnu: "situation du contrat pas encore précisée",
};

function euros(value: number): string {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(value))} €`;
}

export function contractDateChoices(opcoId: string | null): { id: ContractDateBucket; label: string }[] {
  if (opcoId === "atlas") {
    return [
      { id: "before_april_2026", label: "Avant le 1er avril 2026" },
      { id: "from_april_2026", label: "À partir du 1er avril 2026" },
    ];
  }
  if (opcoId === "opco_mobilites") {
    return [
      { id: "signed_2025", label: "Signé en 2025" },
      { id: "from_january_2026", label: "À partir du 1er janvier 2026" },
    ];
  }
  return [];
}

export function contractStatusChoices(opcoId: string | null): { id: ContractStatus; label: string }[] {
  if (opcoId === "akto" || opcoId === "ep" || opcoId === "atlas") {
    return [
      { id: "salaire_maintenu", label: "Salaire maintenu pendant le séjour" },
      { id: "contrat_suspendu", label: "Contrat suspendu pendant le séjour" },
      { id: "inconnu", label: "Je ne connais pas encore la situation" },
    ];
  }
  return [];
}

function statusAffects(opcoId: string | null): boolean {
  return opcoId === "akto" || opcoId === "ep" || opcoId === "atlas";
}

function publicOpcoLabel(opcoId: string | null): string | null {
  if (!opcoId) return "Pas encore identifié";
  if (opcoId === PUBLIC_SECTOR_OPCO.id) return PUBLIC_SECTOR_OPCO.label;
  return PUBLIC_OPCOS.find((opco) => opco.id === opcoId)?.label ?? null;
}

function quotedTransport(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  return Math.round(value);
}

function answersFor(input: PublicEstimateInput, participants: number, mode: ContractMode): GuidedAnswers {
  const knownId = input.status === "alternant" ? input.opcoId : null;
  const known = Boolean(knownId && (knownId === "cnfpt" || PUBLIC_OPCOS.some((opco) => opco.id === knownId)));
  const atlasBefore = knownId === "atlas" && input.contractDate === "before_april_2026" ? participants : 0;
  const mobilitesBefore = knownId === "opco_mobilites" && input.contractDate === "signed_2025" ? participants : 0;
  return {
    ...INITIAL_GUIDED_ANSWERS,
    destinationKnown: "yes",
    destination: input.destination,
    durationDays: input.days,
    durationUnknown: false,
    participants,
    opcoKnowledge: known ? "all" : "none",
    opcoRows: known && knownId ? [{ id: knownId, count: participants }] : [],
    companions: 0,
    transportQuote: quotedTransport(input.transportPerPerson) === null ? "no" : "yes",
    transportQuoteMode: "perPerson",
    transportPerPerson: quotedTransport(input.transportPerPerson),
    refinements: {
      ...INITIAL_GUIDED_ANSWERS.refinements,
      atlasContractMode: mode,
      aktoContractMode: mode,
      epContractMode: mode,
      atlasBeforeApril2026: atlasBefore,
      opcoMobilitesBefore2026: mobilitesBefore,
    },
  };
}

const PERSONAL_ZERO_TITLE = "D’après nos informations, ton calcul personnel est de 0 €.";

/** Le titre individuel parle à un jeune. Le groupe s’adresse à l’établissement. */
function groupHeading(heading: { title: string; footnote: string | null }, apprentices: number): { title: string; footnote: string | null } {
  if (!apprentices) return { title: PERSONAL_ZERO_TITLE, footnote: null };
  if (heading.title === FUNDED_TITLE) {
    return { title: "Le séjour du groupe est financé en grande partie*", footnote: "*Dans la majorité des cas, par l’OPCO de l’entreprise." };
  }
  if (heading.title === PERSONAL_ZERO_TITLE) {
    return { title: "D’après nos informations, le financement OPCO de ce groupe est de 0 €.", footnote: null };
  }
  if (heading.title === "D’après nos informations, une aide accompagne ton séjour.") {
    return { title: "D’après nos informations, une aide accompagne le séjour du groupe.", footnote: null };
  }
  return heading;
}

function fundedTitle(funding: number | null, stay: number): { title: string; footnote: string | null } {
  if (funding !== null && funding > 0 && stay > 0 && funding * 2 >= stay) {
    return { title: FUNDED_TITLE, footnote: FUNDED_FOOTNOTE };
  }
  if (funding === 0) return { title: PERSONAL_ZERO_TITLE, footnote: null };
  if (funding === null) return { title: "Ton séjour se prépare avec AMI Panorama.", footnote: null };
  return { title: "D’après nos informations, une aide accompagne ton séjour.", footnote: null };
}

function zeroText(input: PublicEstimateInput): string {
  const where = input.destination;
  if (input.opcoId === "atlas" && input.contractDate !== "before_april_2026" && input.days < 15) {
    return `D’après nos informations, pour un contrat ATLAS signé à partir du 1er avril 2026, l’aide de ton calcul commence à 15 jours. Sur ${input.days} jours à ${where}, ton montant personnel est de 0 €. AMI Panorama monte le dossier avec toi.`;
  }
  if (input.opcoId === "opco_mobilites" && input.contractDate === "signed_2025") {
    return `D’après nos informations, pour un contrat OPCO Mobilités signé en 2025, l’aide de ce calcul est rattachée à ton école. Ton montant personnel est de 0 € pour ${where}. AMI Panorama monte le dossier avec toi.`;
  }
  if (input.opcoId === "cnfpt") {
    return `D’après nos informations, pour un apprenti du secteur public, les frais de mobilité internationale ne sont pas dans ton calcul personnel. Ton montant est de 0 € pour ${where}. AMI Panorama monte le dossier avec toi.`;
  }
  if (input.opcoId === "opcommerce") {
    return `D’après nos informations, l’aide de L’Opcommerce de ce calcul accompagne ton école. Ton montant personnel est de 0 € pour ${where}. AMI Panorama monte le dossier avec toi.`;
  }
  return `D’après nos informations, ton montant personnel est de 0 € pour ${where}. AMI Panorama monte le dossier avec toi.`;
}

function positiveText(destination: string, funding: number, remainder: number, perPerson: string): string {
  const remainderSentence = remainder > 0
    ? ` Il peut rester un reste à charge d’environ ${euros(remainder)}${perPerson}.`
    : " Dans cette estimation, il ne reste pas de reste à charge.";
  return `D’après nos informations, le financement indicatif est d’environ ${euros(funding)}${perPerson} pour ${destination}.${remainderSentence} AMI Panorama monte le dossier avec toi.`;
}

function estimateOnce(input: PublicEstimateInput, participants: number, mode: ContractMode): PublicEstimate {
  const outcome = buildGuidedOutcome(answersFor(input, participants, mode));
  const stayEuros = outcome.result.totalCostPerStudent;
  const student = input.status === "etudiant";
  const apprenticeEuros = student ? null : Math.round(outcome.result.financementMoyen);
  const fundingEuros = apprenticeEuros;
  const remainderEuros = student || fundingEuros === null ? stayEuros : Math.max(0, stayEuros - fundingEuros);
  const opcoLabel = student ? null : publicOpcoLabel(input.opcoId);
  const perPerson = participants > 1 ? " par personne" : "";
  const heading = fundedTitle(fundingEuros, stayEuros);
  const text = student
    ? `D’après nos informations, les aides les plus courantes accompagnent l’alternance. Pour ton séjour à ${input.destination}, le prix indicatif est de ${euros(stayEuros)}. Un reste à charge peut subsister, par exemple ${fundingExamplePhrase()}. AMI Panorama monte le dossier avec toi.`
    : fundingEuros === 0
      ? zeroText(input)
      : positiveText(input.destination, fundingEuros ?? 0, remainderEuros, perPerson);

  return {
    mode: input.mode,
    status: input.status,
    destination: input.destination,
    days: outcome.days,
    participants,
    opcoLabel,
    contractDate: input.contractDate ?? null,
    contractStatus: input.contractStatus ?? null,
    stayEuros,
    transportEuros: outcome.transport.value,
    transportQuoted: outcome.transport.source === "quote",
    apprenticeEuros,
    fundingEuros,
    remainderEuros,
    referentNote: student ? null : REFERENT_MOBILITY_NOTE,
    title: heading.title,
    footnote: heading.footnote,
    text,
    watchNote: fundingWatchNote,
  };
}

function lowerEstimate(input: PublicEstimateInput, participants: number): PublicEstimate {
  const maintained = estimateOnce(input, participants, "miseADisposition");
  const suspended = estimateOnce(input, participants, "miseEnVeille");
  const maintainedAmount = maintained.apprenticeEuros ?? Number.POSITIVE_INFINITY;
  const suspendedAmount = suspended.apprenticeEuros ?? Number.POSITIVE_INFINITY;
  const chosen = maintainedAmount <= suspendedAmount ? maintained : suspended;
  if (maintainedAmount === suspendedAmount) return chosen;
  return {
    ...chosen,
    text: `${chosen.text} D’après nos informations, les deux situations de contrat ont été comparées et le montant le plus prudent est retenu.`,
  };
}

function estimateCore(input: PublicEstimateInput, participants: number): PublicEstimate {
  const unresolved = input.contractStatus == null || input.contractStatus === "inconnu";
  if (input.status === "alternant" && statusAffects(input.opcoId) && unresolved) {
    return lowerEstimate(input, participants);
  }
  const mode: ContractMode = input.contractStatus === "contrat_suspendu" ? "miseEnVeille" : "miseADisposition";
  return estimateOnce(input, participants, mode);
}

export function estimatePublicMobility(input: PublicEstimateInput): PublicEstimate {
  const participants = input.mode === "individuel" ? 1 : Math.max(2, Math.round(input.participants));
  return estimateCore(input, participants);
}

export function estimateGroupMobility(input: {
  destination: string;
  days: number;
  lines: GroupLineInput[];
  /** Défaut : les frais de référent restent en interne et ne changent pas le reste à charge. */
  referentChoice?: GroupReferentChoice;
  companions?: number;
  /** Devis aller-retour par personne. Absent : tarif moyen du catalogue. */
  transportPerPerson?: number | null;
}): GroupEstimate {
  const choice = input.referentChoice ?? "keep";
  const transportPerPerson = quotedTransport(input.transportPerPerson);
  const shared = { destination: input.destination, days: input.days, transportPerPerson };
  const lines = input.lines
    .map((line) => ({ ...line, count: Math.max(0, Math.round(line.count)) }))
    .filter((line) => line.count > 0)
    .map((line): GroupLineEstimate => {
      const estimate = estimateCore(
        {
          mode: "individuel",
          status: "alternant",
          destination: shared.destination,
          days: shared.days,
          transportPerPerson: shared.transportPerPerson,
          opcoId: line.opcoId,
          participants: line.count,
          contractDate: line.contractDate,
          contractStatus: line.contractStatus,
        },
        line.count,
      );
      const referent = describePublicReferent({
        opcoId: line.opcoId,
        days: estimate.days,
        destination: input.destination,
        contractDate: line.contractDate,
      });
      const perPerson = estimate.fundingEuros ?? 0;
      return {
        opcoId: line.opcoId,
        label: estimate.opcoLabel ?? "OPCO",
        count: line.count,
        fundingPerPersonEuros: perPerson,
        fundingTotalEuros: perPerson * line.count,
        remainderPerPersonEuros: estimate.remainderEuros,
        remainderTotalEuros: estimate.remainderEuros * line.count,
        referentPerPersonEuros: referent.perPersonEuros,
        referentToConfirm: referent.toConfirm,
        referentCaution: referent.caution,
      };
    });
  const apprentices = lines.reduce((sum, line) => sum + line.count, 0);
  const sample = estimateCore(
    { mode: "individuel", status: "alternant", destination: shared.destination, days: shared.days, transportPerPerson: shared.transportPerPerson, opcoId: "akto", participants: 1, contractStatus: "salaire_maintenu" },
    1,
  );
  const stayPerPersonEuros = sample.stayEuros;
  const totalStayEuros = stayPerPersonEuros * apprentices;
  const totalFundingEuros = lines.reduce((sum, line) => sum + line.fundingTotalEuros, 0);
  const remainderBeforeEuros = lines.reduce((sum, line) => sum + line.remainderTotalEuros, 0);
  const referentFeesTotalEuros = lines.reduce((sum, line) => sum + line.referentPerPersonEuros * line.count, 0);
  const policy = applyReferentPolicy({
    stayPerPersonEuros,
    apprentices,
    referentFeesTotalEuros,
    remainderBeforeEuros,
    choice,
    companions: input.companions ?? 1,
  });
  const heading = groupHeading(fundedTitle(apprentices ? totalFundingEuros / apprentices : 0, stayPerPersonEuros), apprentices);
  const keptText = `D’après nos informations, pour ${apprentices} apprenti${apprentices > 1 ? "s" : ""} à ${input.destination}, l’aide personnelle estimée est d’environ ${euros(totalFundingEuros)} au total, et le reste à charge d’environ ${euros(remainderBeforeEuros)}. AMI Panorama monte le dossier avec l’établissement.`;
  const reinjectedText = `D’après nos informations, pour ${apprentices} apprenti${apprentices > 1 ? "s" : ""} à ${input.destination}, le financement OPCO est d’environ ${euros(totalFundingEuros)}, les frais de référent réinjectés d’environ ${euros(policy.reinjectedEuros)}, et le reste à charge d’environ ${euros(policy.remainderEuros)}. AMI Panorama monte le dossier avec l’établissement.`;
  const text = apprentices === 0
    ? "Ajoute au moins un apprenti pour voir l’estimation."
    : choice === "keep"
      ? keptText
      : reinjectedText;
  const referentCautions = [...new Set(lines.map((line) => line.referentCaution).filter((caution): caution is string => Boolean(caution)))];

  return {
    destination: input.destination,
    days: sample.days,
    apprentices,
    stayPerPersonEuros,
    totalStayEuros,
    totalFundingEuros,
    transportPerPersonEuros: sample.transportEuros,
    transportQuoted: sample.transportQuoted,
    totalRemainderEuros: policy.remainderEuros,
    lines,
    referentNote: choice === "keep"
      ? REFERENT_MOBILITY_NOTE
      : "D’après nos informations, les frais de référent mobilité retenus ici sont financés selon le forfait de l’OPCO. Le montant réinjecté vient réduire le reste à charge du groupe.",
    title: heading.title,
    footnote: heading.footnote,
    text,
    referentChoice: choice,
    referentChoiceLabel: GROUP_REFERENT_CHOICES.find((item) => item.id === choice)?.label ?? GROUP_REFERENT_CHOICES[2].label,
    companions: policy.companions,
    referentFeesTotalEuros: policy.referentFeesTotalEuros,
    reinjectedEuros: policy.reinjectedEuros,
    unusedReferentEuros: policy.unusedReferentEuros,
    companionCostPerPersonEuros: policy.companionCostPerPersonEuros,
    companionCostTotalEuros: policy.companionCostTotalEuros,
    companionsCoveredEuros: policy.companionsCoveredEuros,
    remainingCompanionEuros: policy.remainingCompanionEuros,
    averageRemainderEuros: policy.averageRemainderEuros,
    referentCautions,
  };
}

export function estimateSummary(estimate: PublicEstimate): string {
  const lines = [
    "SIMULATEUR GLOBAL WEEKS",
    `Mobilité : ${estimate.mode === "individuel" ? "individuelle" : "de groupe"}`,
    `Statut : ${estimate.status === "alternant" ? "Alternant" : "Étudiant"}`,
    `Destination : ${estimate.destination}`,
    `Durée : ${estimate.days} jours`,
    `Personnes : ${estimate.participants}`,
    `OPCO : ${estimate.opcoLabel ?? "non concerné (étudiant)"}`,
    `Date de contrat : ${estimate.contractDate ? DATE_LABEL[estimate.contractDate] : "non précisée"}`,
    `Situation du contrat : ${estimate.contractStatus ? STATUS_LABEL[estimate.contractStatus] : "non précisée"}`,
    `Prix indicatif du séjour : ${Math.round(estimate.stayEuros)} €`,
    `Transport aller-retour : ${Math.round(estimate.transportEuros)} €${estimate.transportQuoted ? " (devis)" : " (tarif moyen estimé, d’après nos informations)"}`,
    `Financement apprenti : ${estimate.apprenticeEuros === null ? "non calculé (étudiant)" : `${Math.round(estimate.apprenticeEuros)} €`}`,
    `Financement indicatif : ${estimate.fundingEuros === null ? "non calculé (étudiant)" : `${Math.round(estimate.fundingEuros)} €`}`,
    `Reste à charge indicatif : ${Math.round(estimate.remainderEuros)} €`,
    estimate.text,
  ];
  if (estimate.footnote) lines.push(estimate.footnote);
  if (estimate.referentNote) lines.push(estimate.referentNote);
  return lines.join("\n");
}

export function groupSummary(group: GroupEstimate): string {
  const lines = [
    "SIMULATEUR GLOBAL WEEKS",
    "Mobilité : de groupe",
    `Destination : ${group.destination}`,
    `Durée : ${group.days} jours`,
    `Transport aller-retour : ${group.transportPerPersonEuros} €${group.transportQuoted ? " (devis)" : " (tarif moyen estimé, d’après nos informations)"}`,
    `Apprentis : ${group.apprentices}`,
    ...group.lines.map((line) => `${line.label} × ${line.count} : ${line.fundingPerPersonEuros} € par personne, ${line.fundingTotalEuros} € au total, reste ${line.remainderPerPersonEuros} € par personne, forfait référent ${line.referentPerPersonEuros} €`),
    `Aide personnelle totale : ${group.totalFundingEuros} €`,
    `Choix des frais de référent : ${group.referentChoiceLabel}`,
    `Frais de référent : ${group.referentFeesTotalEuros} €`,
    `Frais de référent réinjectés : ${group.reinjectedEuros} €`,
    `Accompagnateurs : ${group.companions}`,
    `Accompagnateurs couverts : ${group.companionsCoveredEuros} €`,
    `Coût d’accompagnateur restant : ${group.remainingCompanionEuros} €`,
    `Reste à charge du groupe : ${group.totalRemainderEuros} €`,
    `Reste moyen par apprenti : ${Math.round(group.averageRemainderEuros)} €`,
    group.text,
    group.referentNote,
    ...group.referentCautions,
  ];
  return lines.join("\n");
}
