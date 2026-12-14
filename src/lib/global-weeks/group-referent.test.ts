import { describe, expect, it } from "vitest";
import { computeSimulation } from "@/lib/simulator/engine";
import { defaultEligibleCosts } from "@/lib/simulator/guided-config";
import { OPCO_BY_ID } from "@/lib/simulator/opco-config";
import type { OpcoConfig } from "@/lib/simulator/types";
import {
  CFA_MOBILITY_NOTE,
  GROUP_REFERENT_CHOICES,
  applyReferentPolicy,
  describePublicReferent,
  stepCompanionCount,
} from "./group-referent";
import { estimateGroupMobility, estimatePublicMobility, estimateSummary } from "./public-estimate";

const banned = /prend en charge|pris en charge|prise en charge|pas automatique|sans garantir|—/;

/**
 * Séjour d'une nuit à 500 € : le moteur compte 2 jours calendaires.
 * AFDAS est plafonné au coût du séjour (500 €) et son forfait référent court est 400 €.
 * OPCO EP compte une semaine entamée : 500 €, forfait référent 500 €.
 * L'Opcommerce : 0 € d'aide apprenti, 500 € de forfait référent.
 * Les 11 sans OPCO sont à 0 € : aucun forfait n'est inventé.
 */
function controlCase() {
  const nights = 1;
  const eligible = defaultEligibleCosts(nights);
  const unknown: OpcoConfig = {
    id: "sans_opco",
    label: "Pas encore identifié",
    referent: { type: "fixed", amount: 0 },
    apprenti: { type: "fixed", amount: 0 },
    status: "to_confirm",
  };
  const simulation = computeSimulation({
    stay: {
      nights,
      programmeCost: 500,
      transportCost: 0,
      accommodationCost: eligible.accommodation,
      mealsCost: eligible.meals,
      otherMobilityCost: 0,
    },
    rows: [
      { config: OPCO_BY_ID.afdas, count: 5 },
      { config: OPCO_BY_ID.ep, count: 1 },
      { config: OPCO_BY_ID.opcommerce, count: 2 },
      { config: unknown, count: 11 },
    ],
    keptTotal: 0,
    selections: {
      destinationZone: "europe",
      afdasTrainingLevel: "postBac",
      aktoTrainingLevel: "postBac",
      epContractMode: "miseADisposition",
    },
  });
  return applyReferentPolicy({
    stayPerPersonEuros: simulation.totalCostPerStudent,
    apprentices: simulation.totalStudents,
    referentFeesTotalEuros: simulation.referentTotal,
    remainderBeforeEuros: simulation.racBeforeTotal,
    choice: "reinvest",
    companions: 1,
  });
}

describe("frais de référent du groupe", () => {
  it("avance le stepper de 1 à 4 et au-delà, sans descendre sous 1", () => {
    expect(stepCompanionCount(1, -1)).toBe(1);
    expect(stepCompanionCount(1, 1)).toBe(2);
    expect(stepCompanionCount(2, 1)).toBe(3);
    expect(stepCompanionCount(3, 1)).toBe(4);
    expect(stepCompanionCount(4, 1)).toBe(5);
    expect(stepCompanionCount(4, 3)).toBe(7);
    expect(stepCompanionCount(Number.NaN, 0)).toBe(1);
    expect(stepCompanionCount(Number.NaN, 1)).toBe(2);
    expect(stepCompanionCount(0, 0)).toBe(1);
  });

  it("retient les forfaits déjà codés, et marque le reste à vérifier", () => {
    expect(describePublicReferent({ opcoId: "afdas", days: 8, destination: "Séville" }).perPersonEuros).toBe(400);
    expect(describePublicReferent({ opcoId: "afdas", days: 30, destination: "Séville" }).perPersonEuros).toBe(500);
    expect(describePublicReferent({ opcoId: "ep", days: 8, destination: "Séville" }).perPersonEuros).toBe(500);
    expect(describePublicReferent({ opcoId: "opcommerce", days: 8, destination: "Séville" }).perPersonEuros).toBe(500);
    expect(describePublicReferent({ opcoId: "akto", days: 8, destination: "Séville" }).perPersonEuros).toBe(500);
    expect(describePublicReferent({ opcoId: "ocapiat", days: 8, destination: "Séville" }).perPersonEuros).toBe(500);
    expect(describePublicReferent({ opcoId: "opco_sante", days: 8, destination: "Séville" }).perPersonEuros).toBe(500);
    const akto = describePublicReferent({ opcoId: "akto", days: 8, destination: "Montréal" });
    expect(akto.caution).toContain("600");
    expect(akto.caution).toContain("à vérifier");
    const unknown = describePublicReferent({ opcoId: null, days: 8, destination: "Séville" });
    expect(unknown.perPersonEuros).toBe(0);
    expect(unknown.toConfirm).toBe(true);
    expect(unknown.caution).toContain("à vérifier");
    const legacy = describePublicReferent({ opcoId: "opco_mobilites", days: 8, destination: "Séville", contractDate: "signed_2025" });
    expect(legacy.perPersonEuros).toBe(1200);
    expect(legacy.toConfirm).toBe(true);
    expect(legacy.caution).toContain("à vérifier");
    const copy = [
      ...GROUP_REFERENT_CHOICES.map((choice) => choice.label),
      akto.caution,
      unknown.caution,
      legacy.caution,
      describePublicReferent({ opcoId: "ep", days: 8, destination: "Séville" }).caution,
      describePublicReferent({ opcoId: "afdas", days: 8, destination: "Séville" }).caution,
      describePublicReferent({ opcoId: "opco_sante", days: 8, destination: "Séville" }).caution,
      describePublicReferent({ opcoId: "cnfpt", days: 8, destination: "Séville" }).caution,
      describePublicReferent({ opcoId: "atlas", days: 8, destination: "Séville", contractDate: "before_april_2026" }).caution,
    ].join(" ");
    expect(copy).not.toMatch(banned);
    expect(copy).not.toMatch(/réinject|réinvest/i);
    expect(CFA_MOBILITY_NOTE).toContain("Le CFA reste libre de l’usage de son budget");
    expect(CFA_MOBILITY_NOTE).not.toMatch(/réinject|réinvest/i);
    expect(copy.toLowerCase()).not.toContain("chambre");
  });

  it("mobilise tout le budget : 19 apprentis, total 9 500, financement 3 000, contribution 3 500, reste 3 000", () => {
    const nights = 1;
    const eligible = defaultEligibleCosts(nights);
    const simulation = computeSimulation({
      stay: {
        nights,
        programmeCost: 500,
        transportCost: 0,
        accommodationCost: eligible.accommodation,
        mealsCost: eligible.meals,
        otherMobilityCost: 0,
      },
      rows: [
        { config: OPCO_BY_ID.afdas, count: 5 },
        { config: OPCO_BY_ID.ep, count: 1 },
        { config: OPCO_BY_ID.opcommerce, count: 2 },
        {
          config: {
            id: "sans_opco",
            label: "Pas encore identifié",
            referent: { type: "fixed", amount: 0 },
            apprenti: { type: "fixed", amount: 0 },
            status: "to_confirm",
          },
          count: 11,
        },
      ],
      keptTotal: 0,
      selections: {
        destinationZone: "europe",
        afdasTrainingLevel: "postBac",
        epContractMode: "miseADisposition",
      },
    });
    // Une nuit : AFDAS est limité au coût réel, OPCO EP compte une seule semaine entamée.
    expect(simulation.perOpco[0].apprentiAmount).toBe(500);
    expect(simulation.perOpco[0].referentAmount).toBe(400);
    expect(simulation.perOpco[1].apprentiAmount).toBe(500);
    expect(simulation.perOpco[1].referentAmount).toBe(500);
    expect(simulation.perOpco[2].apprentiAmount).toBe(0);
    expect(simulation.perOpco[2].referentAmount).toBe(500);
    expect(simulation.perOpco[3].apprentiAmount).toBe(0);
    expect(simulation.perOpco[3].referentAmount).toBe(0);
    expect(simulation.totalStudents).toBe(19);
    expect(simulation.totalCostAll).toBe(9500);
    expect(simulation.apprentiTotal).toBe(3000);
    expect(simulation.referentTotal).toBe(3500);

    const reinjected = controlCase();
    expect(reinjected.choice).toBe("reinvest");
    expect(simulation.totalCostAll).toBe(9500);
    expect(simulation.apprentiTotal).toBe(3000);
    expect(reinjected.reinjectedEuros).toBe(3500);
    expect(reinjected.remainderEuros).toBe(3000);
    expect(Math.round(reinjected.averageRemainderEuros)).toBe(158);
    expect(simulation.reinjected).toBe(3500);
    expect(simulation.racFinalTotal).toBe(3000);
    expect(Math.round(simulation.racAvg)).toBe(158);
  });

  it("laisse le reste inchangé quand l’établissement garde les frais en interne", () => {
    const base = controlCase();
    const kept = applyReferentPolicy({
      stayPerPersonEuros: 500,
      apprentices: 19,
      referentFeesTotalEuros: 3500,
      remainderBeforeEuros: 6500,
      choice: "keep",
      companions: 4,
    });
    expect(base.reinjectedEuros).toBe(3500);
    expect(kept.reinjectedEuros).toBe(0);
    expect(kept.companions).toBe(0);
    expect(kept.remainderEuros).toBe(6500);
    expect(Math.round(kept.averageRemainderEuros)).toBe(342);
    expect(kept.remainingCompanionEuros).toBe(0);
  });

  it("déduit les accompagnateurs du budget mobilité et ne contribue que le solde", () => {
    const covered = applyReferentPolicy({
      stayPerPersonEuros: 500,
      apprentices: 19,
      referentFeesTotalEuros: 3500,
      remainderBeforeEuros: 6500,
      choice: "companions",
      companions: 2,
    });
    expect(covered.companions).toBe(2);
    expect(covered.companionCostTotalEuros).toBe(1000);
    expect(covered.companionsCoveredEuros).toBe(1000);
    expect(covered.reinjectedEuros).toBe(2500);
    expect(covered.remainingCompanionEuros).toBe(0);
    expect(covered.remainderEuros).toBe(4000);

    const short = applyReferentPolicy({
      stayPerPersonEuros: 500,
      apprentices: 19,
      referentFeesTotalEuros: 3500,
      remainderBeforeEuros: 6500,
      choice: "companions",
      companions: 8,
    });
    expect(short.companions).toBe(8);
    expect(short.companionCostTotalEuros).toBe(4000);
    expect(short.companionsCoveredEuros).toBe(3500);
    expect(short.reinjectedEuros).toBe(0);
    expect(short.remainingCompanionEuros).toBe(500);
    expect(short.remainderEuros).toBe(6500);
    expect(applyReferentPolicy({
      stayPerPersonEuros: 500,
      apprentices: 19,
      referentFeesTotalEuros: 3500,
      remainderBeforeEuros: 6500,
      choice: "companions",
      companions: 0,
    }).companions).toBe(1);
  });

  it("branche le choix sur le groupe, et jamais sur le calcul individuel", () => {
    const lines = [
      { opcoId: "afdas", count: 5 },
      { opcoId: "ep" as const, count: 1, contractStatus: "salaire_maintenu" as const },
      { opcoId: "opcommerce", count: 2 },
      { opcoId: null, count: 11 },
    ];
    const kept = estimateGroupMobility({ destination: "Séville", days: 8, lines });
    expect(kept.referentChoice).toBe("keep");
    expect(kept.reinjectedEuros).toBe(0);
    // Catalogue 8 jours à Séville (1 239 €) : le moteur ne reprend pas les 500 € du cas d'une nuit.
    // AFDAS verse son forfait Europe de 1 000 €, OPCO EP compte 2 semaines entamées.
    expect(kept.stayPerPersonEuros).toBe(1239);
    expect(kept.lines[0].fundingPerPersonEuros).toBe(1000);
    expect(kept.lines[1].fundingPerPersonEuros).toBe(1000);
    expect(kept.referentFeesTotalEuros).toBe(5 * 400 + 500 + 2 * 500);
    expect(kept.lines.map((line) => line.referentPerPersonEuros)).toEqual([400, 500, 500, 0]);
    expect(kept.lines[3].fundingPerPersonEuros).toBeGreaterThan(0);
    expect(kept.lines[3].referentToConfirm).toBe(true);
    expect(kept.totalRemainderEuros).toBe(kept.lines.reduce((sum, line) => sum + line.remainderTotalEuros, 0));
    expect(kept.text).not.toMatch(/réinject|réinvest/i);
    expect(kept.referentChoiceLabel).toBe("Non");
    expect(`${kept.title} ${kept.text}`).not.toMatch(banned);

    const all = estimateGroupMobility({ destination: "Séville", days: 8, lines, referentChoice: "reinvest" });
    expect(all.reinjectedEuros).toBe(Math.min(3500, kept.totalRemainderEuros));
    expect(all.totalRemainderEuros).toBe(kept.totalRemainderEuros - all.reinjectedEuros);
    expect(Math.round(all.averageRemainderEuros)).toBe(Math.round(all.totalRemainderEuros / 19));
    expect(all.text).toContain("contribution du CFA (budget mobilité)");
    expect(all.referentChoiceLabel).toBe("Oui, pour réduire le reste à charge des apprentis");
    expect(`${all.title} ${all.text} ${all.referentNote}`).not.toMatch(banned);
    expect(`${all.title} ${all.text} ${all.referentNote}`).not.toMatch(/réinject|réinvest/i);

    const companions = estimateGroupMobility({
      destination: "Séville",
      days: 8,
      referentChoice: "companions",
      companions: 2,
      lines: [{ opcoId: "opcommerce", count: 2 }],
    });
    expect(companions.title).toBe("D’après nos informations, le financement OPCO de ce groupe est de 0 €.");
    expect(companions.title).not.toContain("calcul personnel");
    expect(companions.stayPerPersonEuros).toBe(1239);
    expect(companions.referentFeesTotalEuros).toBe(1000);
    expect(companions.companionCostTotalEuros).toBe(2478);
    expect(companions.companionsCoveredEuros).toBe(1000);
    expect(companions.reinjectedEuros).toBe(0);
    expect(companions.remainingCompanionEuros).toBe(1478);

    const solo = estimatePublicMobility({
      mode: "individuel",
      status: "alternant",
      destination: "Montréal",
      days: 8,
      opcoId: "akto",
      participants: 1,
      contractStatus: "salaire_maintenu",
    });
    expect(solo.fundingEuros).toBe(1500);
    expect(solo.remainderEuros).toBe(209);
    expect(estimateSummary(solo)).not.toMatch(/réinject|réinvest/i);
    expect(estimateSummary(solo)).not.toContain("Contribution du CFA");
  });
});
