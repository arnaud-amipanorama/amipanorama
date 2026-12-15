import { evaluateRule } from "@/lib/simulator/engine";
import { daysToNights } from "@/lib/simulator/guided";
import { defaultEligibleCosts } from "@/lib/simulator/guided-config";
import { DESTINATION_TARIFFS, LEGACY_OPCOS, OPCO_BY_ID } from "@/lib/simulator/opco-config";
import type { OpcoConfig, RuleContext } from "@/lib/simulator/types";

/**
 * Choix du CFA sur son propre budget mobilité.
 * `keep` est le défaut : aucune contribution, le reste à charge du groupe ne change pas.
 * Le forfait versé par l'OPCO n'est pas présenté comme affecté au séjour.
 */
export type GroupReferentChoice = "reinvest" | "companions" | "keep";

export const CFA_MOBILITY_QUESTION = "Le CFA souhaite-t-il mobiliser une partie de son budget mobilité ?";

export const CFA_MOBILITY_NOTE =
  "Le forfait référent mobilité versé par l’OPCO finance l’accompagnement de la mobilité par le CFA. Le CFA reste libre de l’usage de son budget, dans le respect des règles de son OPCO.";

export const CFA_CONTRIBUTION_LABEL = "Contribution du CFA (budget mobilité)";

export const GROUP_REFERENT_CHOICES: { id: GroupReferentChoice; label: string }[] = [
  { id: "reinvest", label: "Oui, pour réduire le reste à charge des apprentis" },
  { id: "companions", label: "Oui, en partie, pour financer nos accompagnateurs" },
  { id: "keep", label: "Non" },
];

export const MIN_GROUP_COMPANIONS = 1;

/** Stepper : 1, 2, 3, 4, puis au-delà. Le minimum reste 1. */
export function stepCompanionCount(current: number, delta: number): number {
  const base = Number.isFinite(current) ? Math.round(current) : MIN_GROUP_COMPANIONS;
  const step = Number.isFinite(delta) ? Math.round(delta) : 0;
  return Math.max(MIN_GROUP_COMPANIONS, base + step);
}

export type ReferentPolicyInput = {
  stayPerPersonEuros: number;
  apprentices: number;
  referentFeesTotalEuros: number;
  remainderBeforeEuros: number;
  choice: GroupReferentChoice;
  companions: number;
};

export type ReferentPolicyResult = {
  choice: GroupReferentChoice;
  companions: number;
  referentFeesTotalEuros: number;
  companionCostPerPersonEuros: number;
  companionCostTotalEuros: number;
  companionsCoveredEuros: number;
  reinjectedEuros: number;
  unusedReferentEuros: number;
  remainingCompanionEuros: number;
  remainderEuros: number;
  averageRemainderEuros: number;
};

/**
 * Contribution du CFA à partir de son budget mobilité.
 * Option 1 : tout le budget estimé vient réduire le reste à charge.
 * Option 2 : le prix du séjour de chaque accompagnateur est déduit de ce budget,
 * puis le solde (plancher 0) réduit le reste à charge.
 * Option 3 : aucune contribution.
 * La contribution ne dépasse jamais le reste à charge.
 */
export function applyReferentPolicy(input: ReferentPolicyInput): ReferentPolicyResult {
  const choice = input.choice;
  const companions = choice === "companions" ? stepCompanionCount(input.companions, 0) : 0;
  const stay = Math.max(0, input.stayPerPersonEuros);
  const referent = Math.max(0, input.referentFeesTotalEuros);
  const remainderBefore = Math.max(0, input.remainderBeforeEuros);
  const companionCostTotal = choice === "companions" ? stay * companions : 0;
  const companionsCovered = Math.min(referent, companionCostTotal);
  const remainingCompanion = Math.max(0, companionCostTotal - referent);
  const planned = choice === "keep" ? 0 : Math.max(0, referent - companionCostTotal);
  const reinjected = Math.min(planned, remainderBefore);
  const remainder = Math.max(0, remainderBefore - reinjected);
  const apprentices = Math.max(0, Math.round(input.apprentices));

  return {
    choice,
    companions,
    referentFeesTotalEuros: referent,
    companionCostPerPersonEuros: choice === "companions" ? stay : 0,
    companionCostTotalEuros: companionCostTotal,
    companionsCoveredEuros: companionsCovered,
    reinjectedEuros: reinjected,
    unusedReferentEuros: planned - reinjected,
    remainingCompanionEuros: remainingCompanion,
    remainderEuros: remainder,
    averageRemainderEuros: apprentices > 0 ? remainder / apprentices : 0,
  };
}

export type PublicReferentLine = {
  perPersonEuros: number;
  /** Le montant affiché lui-même n'est pas confirmé. Le niveau de formation, lui, est signalé à part. */
  toConfirm: boolean;
  caution: string | null;
};

function euros(value: number): string {
  return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(value))} €`;
}

function referentContext(days: number, destination: string, level: "postBac" | "bacOrBelow"): RuleContext {
  const nights = daysToNights(days);
  const eligible = defaultEligibleCosts(nights);
  const zone = DESTINATION_TARIFFS[destination]?.zone ?? "international";
  return {
    nights,
    calendarDays: nights + 1,
    programmeCost: 0,
    transportCost: 0,
    accommodationCost: eligible.accommodation,
    mealsCost: eligible.meals,
    otherMobilityCost: eligible.other,
    totalCost: 0,
    eligibleMobilityCost: eligible.accommodation + eligible.meals + eligible.other,
    selections: {
      destinationZone: zone,
      afdasTrainingLevel: level,
      aktoTrainingLevel: level,
    },
  };
}

function referentAmount(config: OpcoConfig, days: number, destination: string, level: "postBac" | "bacOrBelow" = "postBac"): number {
  return evaluateRule(config.referent, referentContext(days, destination, level)).amount;
}

export function referentConfigForLine(opcoId: string | null, contractDate?: string | null): OpcoConfig | null {
  if (!opcoId) return null;
  if (opcoId === "atlas" && contractDate === "before_april_2026") return LEGACY_OPCOS.atlasBeforeApril2026;
  if (opcoId === "opco_mobilites" && contractDate === "signed_2025") return LEGACY_OPCOS.opcoMobilitesBefore2026;
  return OPCO_BY_ID[opcoId] ?? null;
}

/**
 * Forfait référent par apprenti, lu dans les règles OPCO déjà codées.
 * Le niveau retenu est le post-bac, défaut du moteur. L'autre palier est signalé, pas inventé.
 * Sans OPCO identifié, le forfait est 0 € : aucune moyenne n'est substituée.
 */
export function describePublicReferent(input: {
  opcoId: string | null;
  days: number;
  destination: string;
  contractDate?: string | null;
}): PublicReferentLine {
  const config = referentConfigForLine(input.opcoId, input.contractDate);
  if (!config) {
    return {
      perPersonEuros: 0,
      toConfirm: true,
      caution: "OPCO pas encore identifié : aucun forfait référent n’est ajouté, d’après nos informations. Le montant est à vérifier.",
    };
  }

  const amount = referentAmount(config, input.days, input.destination);
  const bac = referentAmount(config, input.days, input.destination, "bacOrBelow");
  const parts: string[] = [];

  if ((config.id === "akto" || config.id === "afdas") && bac !== amount) {
    const name = config.id === "akto" ? "AKTO" : "AFDAS";
    parts.push(
      `D’après nos informations, le forfait ${name} est de ${euros(amount)} pour cette durée, ou de ${euros(bac)} jusqu’au bac. Ce calcul retient ${euros(amount)}. Le niveau bac ou infra est à vérifier.`,
    );
  }

  if (config.id === "opco_mobilites_before_202601") {
    parts.push(
      `D’après nos informations, le forfait référent des contrats OPCO Mobilités antérieurs à 2026 est de ${euros(amount)} dans ce calcul. Ce barème historique est à vérifier.`,
    );
  }

  if (config.id === "atlas_before_202604") {
    parts.push(
      `D’après nos informations, le forfait référent ATLAS est de ${euros(amount)}. Les plafonds de l’aide apprenti pour un contrat signé avant le 1er avril 2026 sont à vérifier.`,
    );
  }

  if (config.id === "cnfpt") {
    parts.push("D’après nos informations, aucun forfait référent chiffré n’est publié pour le secteur public. D’autres aides sont à vérifier.");
  }

  if (config.id === "ep") {
    parts.push(
      `D’après nos informations, le forfait référent OPCO EP est de ${euros(amount)}. Le financement suit 500 € par semaine entamée lorsque le salaire est maintenu, pour toutes les mobilités.`,
    );
  }

  if (config.id === "opco_sante") {
    parts.push(
      `D’après nos informations, le forfait référent OPCO Santé est de ${euros(amount)}. Le transport de l’apprenti au réel est à vérifier et reste hors de ce calcul.`,
    );
  }

  const toConfirm = config.id === "cnfpt" || config.id === "opco_mobilites_before_202601";
  return {
    perPersonEuros: amount,
    toConfirm,
    caution: parts.length ? parts.join(" ") : null,
  };
}
