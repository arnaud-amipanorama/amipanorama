import { describe, expect, it } from "vitest";
import { DESTINATION_TARIFFS } from "@/lib/simulator/opco-config";
import { estimateGroupMobility, estimatePublicMobility, estimateSummary, groupSummary } from "./public-estimate";

const banned = /prend en charge|pris en charge|prise en charge|pas automatique|sans garantir|—/;

const individual = {
  mode: "individuel" as const,
  status: "alternant" as const,
  destination: "Montréal",
  days: 8,
  opcoId: "akto",
  participants: 1,
  contractStatus: "salaire_maintenu" as const,
};

describe("devis de transport", () => {
  it("sans devis, le tarif moyen du catalogue entre dans le séjour", () => {
    const estimate = estimatePublicMobility(individual);
    expect(estimate.transportQuoted).toBe(false);
    expect(estimate.transportEuros).toBe(DESTINATION_TARIFFS["Montréal"].billets);
    expect(estimate.stayEuros).toBe(1059 + 650);
    expect(estimate.fundingEuros).toBe(1500);
    expect(estimate.remainderEuros).toBe(209);
    expect(estimateSummary(estimate)).toContain("tarif moyen estimé, d’après nos informations");
    expect(estimateSummary(estimate)).not.toMatch(banned);
  });

  it("avec un devis, le prix saisi remplace le tarif moyen sans compter le programme deux fois", () => {
    const estimate = estimatePublicMobility({ ...individual, transportPerPerson: 400 });
    expect(estimate.transportQuoted).toBe(true);
    expect(estimate.transportEuros).toBe(400);
    expect(estimate.stayEuros).toBe(1059 + 400);
    expect(estimate.fundingEuros).toBe(1459);
    expect(estimate.remainderEuros).toBe(0);
    expect(estimateSummary(estimate)).toContain("devis");
    expect(estimateSummary(estimate)).not.toMatch(banned);

    const student = estimatePublicMobility({
      mode: "individuel",
      status: "etudiant",
      destination: "Séville",
      days: 8,
      opcoId: null,
      participants: 1,
      transportPerPerson: 180,
    });
    expect(student.transportEuros).toBe(180);
    expect(student.stayEuros).toBe(989 + 180);
    expect(student.fundingEuros).toBeNull();
    expect(student.remainderEuros).toBe(student.stayEuros);
  });

  it("fait entrer le transport dans les règles qui le comptent, et pas dans les autres", () => {
    const uniformationUe = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "uniformation", participants: 1, transportPerPerson: 100,
    });
    const uniformationHorsUe = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Montréal", days: 8, opcoId: "uniformation", participants: 1, transportPerPerson: 100,
    });
    const sante = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "New York", days: 8, opcoId: "opco_sante", participants: 1, transportPerPerson: 100,
    });
    const mobilites = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Montréal", days: 8, opcoId: "opco_mobilites", participants: 1,
      contractDate: "from_january_2026", transportPerPerson: 900,
    });
    const mobilitesPlafond = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "opco_mobilites", participants: 1,
      contractDate: "from_january_2026", transportPerPerson: 2000,
    });
    expect(uniformationUe.fundingEuros).toBe(90 + 100);
    expect(uniformationUe.stayEuros).toBe(989 + 100);
    expect(uniformationHorsUe.fundingEuros).toBe(90);
    expect(uniformationHorsUe.stayEuros).toBe(1059 + 100);
    expect(sante.fundingEuros).toBe(90);
    expect(sante.stayEuros).toBe(1489 + 100);
    expect(mobilites.fundingEuros).toBe(900 + 90);
    expect(mobilitesPlafond.fundingEuros).toBe(1500);
  });

  it("applique Oui et Non au groupe, dans le total et le reste à charge", () => {
    const catalogue = estimateGroupMobility({
      destination: "Séville",
      days: 8,
      lines: [{ opcoId: "opcommerce", count: 2 }],
    });
    expect(catalogue.transportQuoted).toBe(false);
    expect(catalogue.transportPerPersonEuros).toBe(250);
    expect(catalogue.stayPerPersonEuros).toBe(1239);
    expect(catalogue.totalStayEuros).toBe(2478);
    expect(catalogue.totalRemainderEuros).toBe(2478);
    expect(groupSummary(catalogue)).toContain("tarif moyen estimé, d’après nos informations");

    const quoted = estimateGroupMobility({
      destination: "Séville",
      days: 8,
      transportPerPerson: 180,
      lines: [
        { opcoId: "uniformation", count: 2 },
        { opcoId: "opco_sante", count: 1 },
      ],
    });
    expect(quoted.transportQuoted).toBe(true);
    expect(quoted.transportPerPersonEuros).toBe(180);
    expect(quoted.stayPerPersonEuros).toBe(989 + 180);
    expect(quoted.totalStayEuros).toBe((989 + 180) * 3);
    expect(quoted.lines[0].fundingPerPersonEuros).toBe(90 + 180);
    expect(quoted.lines[1].fundingPerPersonEuros).toBe(90);
    expect(quoted.totalFundingEuros).toBe((90 + 180) * 2 + 90);
    expect(quoted.totalRemainderEuros).toBe(quoted.totalStayEuros - quoted.totalFundingEuros);
    const withCompanion = estimateGroupMobility({
      destination: "Séville",
      days: 8,
      transportPerPerson: 180,
      referentChoice: "companions",
      companions: 1,
      lines: [{ opcoId: "opcommerce", count: 2 }],
    });
    expect(withCompanion.companionCostPerPersonEuros).toBe(989 + 180);
    expect(`${quoted.title} ${quoted.text} ${groupSummary(quoted)}`).not.toMatch(banned);
  });
});
