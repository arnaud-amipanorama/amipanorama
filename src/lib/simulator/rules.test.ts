import { describe, expect, it } from "vitest";
import { defaultEligibleCosts } from "./guided-config";
import { computeSimulation } from "./engine";
import { DESTINATION_TARIFFS, LEGACY_OPCOS, OPCO_BY_ID, programmeForDestination } from "./opco-config";

function stay(destination: string, days: number) {
  const nights = days - 1;
  const eligible = defaultEligibleCosts(nights);
  return {
    nights,
    programmeCost: programmeForDestination(destination, nights),
    transportCost: DESTINATION_TARIFFS[destination].billets,
    accommodationCost: eligible.accommodation,
    mealsCost: eligible.meals,
    otherMobilityCost: 0,
  };
}

function apprentice(id: string, destination: string, days: number, selections: Record<string, string>) {
  const config = OPCO_BY_ID[id] ?? LEGACY_OPCOS[id as keyof typeof LEGACY_OPCOS];
  const result = computeSimulation({
    stay: stay(destination, days),
    rows: [{ config, count: 1 }],
    keptTotal: 0,
    selections,
  });
  return result.perOpco[0].apprentiAmount;
}

describe("règles OPCO relues", () => {
  it("retire le billet du calcul OPCO Santé", () => {
    expect(apprentice("opco_sante", "New York", 8, { destinationZone: "international" })).toBe(90);
  });

  it("retire le transport Uniformation hors Union européenne et le garde dans l’UE", () => {
    expect(apprentice("uniformation", "Montréal", 8, { euTransport: "no" })).toBe(90);
    expect(apprentice("uniformation", "Londres", 8, { euTransport: "no" })).toBe(90);
    expect(apprentice("uniformation", "Séville", 8, { euTransport: "yes" })).toBe(340);
    expect(apprentice("uniformation", "Séville", 8, {})).toBe(90);
  });

  it("pointe L’Opcommerce vers la page officielle actuelle", () => {
    const url = OPCO_BY_ID.opcommerce.source?.url ?? "";
    expect(url).toBe("https://www.lopcommerce.com/conditions-generales-de-gestion-et-criteres-de-prise-en-charge/");
    expect(url).not.toContain("conditons");
  });

  it("cite une source et une date pour les règles modifiées", () => {
    for (const id of ["atlas", "opcommerce", "ep", "opco_mobilites", "uniformation", "opco_sante", "cnfpt"]) {
      const source = OPCO_BY_ID[id].source;
      expect(source?.url, id).toMatch(/^https:\/\//);
      expect(source?.checkedAt, id).toBe("08/12/2026");
    }
    expect(OPCO_BY_ID.cnfpt.apprenti).toEqual({ type: "fixed", amount: 0 });
    expect(LEGACY_OPCOS.opcoMobilitesBefore2026.apprenti).toEqual({ type: "fixed", amount: 0 });
  });
});
