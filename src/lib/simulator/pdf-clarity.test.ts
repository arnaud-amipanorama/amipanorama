import { describe, expect, it } from "vitest";
import { tunonMontrealSample, tunonSevilleSample } from "@/app/internal/simulator/sample-scenarios";
import { HALIFAX_MASTERCLASS_LABEL, destinationAddonAmount, OPCO_BY_ID } from "./opco-config";
import {
  accentMonths,
  buildDisplayedHypotheses,
  confidenceForPdf,
  gapBeforeMobilityLine,
  hypothesisIntro,
  mobilitesStayCopy,
  mobilityBudgetSplit,
  pdfSafe,
  unverifiedRuleReason,
} from "./pdf-clarity";

const forbidden = /prise en charge|pris en charge|prend en charge|pas automatique|n[’']est automatique|sans garantir|réinjection|réinjecté|réinvesti|redistribué|garanti|chambre de commerce/i;

describe("clarté du PDF", () => {
  it("accentue les mois saisis sans accent", () => {
    expect(accentMonths("Fevrier 2027")).toBe("Février 2027");
    expect(accentMonths("depart en aout, retour en decembre")).toBe("depart en août, retour en décembre");
    expect(accentMonths("février 2027")).toBe("février 2027");
  });

  it("retire les tournures interdites", () => {
    const source = [
      "Aucun financement n’est garanti.",
      "Ce montant n’est pas une prise en charge garantie. Il sera remplacé par le calcul exact dès que l’OPCO de chaque participant sera connu.",
      "montant pris en charge",
      "pas automatique",
      "réinjection du budget redistribué",
      "chambre de commerce",
    ].join(" ");
    const safe = pdfSafe(source);
    expect(safe).not.toMatch(forbidden);
    expect(safe).toContain("sera remplacé par le calcul exact");
  });

  it("laisse OPCO EP en confiance élevée et baisse seulement une règle encore à confirmer", () => {
    expect(OPCO_BY_ID.ep.status).toBe("validated");
    expect(OPCO_BY_ID.ep.notes).toMatch(/500 € par semaine/);
    expect(OPCO_BY_ID.ep.notes).toMatch(/toutes les mobilités/);
    expect(OPCO_BY_ID.ep.notes).not.toMatch(/à vérifier/i);
    expect(OPCO_BY_ID.ep.notes).toMatch(/pas de seuil de 4 semaines/);
    expect(unverifiedRuleReason("ep")).toBeNull();
    expect(unverifiedRuleReason("opco_mobilites_before_202601")).toMatch(/antérieurs à 2026/);
    expect(unverifiedRuleReason("akto")).toBeNull();
    expect(unverifiedRuleReason("opco_mobilites")).toBeNull();
    const high = { level: "high" as const, label: "Confiance élevée", desc: "Calcul documenté." };
    expect(confidenceForPdf(high, []).label).toBe("Confiance élevée");
    expect(confidenceForPdf(high, []).level).toBe("high");
    const adjusted = confidenceForPdf(high, [unverifiedRuleReason("opco_sante")!]);
    expect(adjusted).toMatchObject({ level: "medium", label: "Confiance moyenne" });
    expect(adjusted.desc).toMatch(/OPCO Santé/);
    expect(adjusted.desc).not.toMatch(forbidden);
  });

  it("décrit l’écart avant budget mobilité quand il est couvert ensuite", () => {
    expect(gapBeforeMobilityLine("279 €", 279, true)).toBe(
      "Écart avant budget mobilité : 279 € par participant, couvert ensuite par le budget mobilité du CFA (voir synthèse)",
    );
    expect(gapBeforeMobilityLine("0 €", 0, true)).toContain("couvre le coût estimé");
    expect(gapBeforeMobilityLine("120 €", 120, false)).not.toContain("couvert ensuite");
  });

  it("distingue le montant retenu OPCO Mobilités de son plafond", () => {
    const copy = mobilitesStayCopy("790 €", "2 000 € HT à l’international");
    expect(copy.how).toContain("790 € sont retenus pour ce séjour");
    expect(copy.condition).toContain("Le plafond est de 2 000 € HT à l’international");
    expect(`${copy.how} ${copy.condition}`).not.toMatch(/jusqu’à 790/);
  });

  it("n’annonce des lignes à confirmer que lorsqu’il y en a", () => {
    expect(hypothesisIntro([{ toConfirm: false }])).toBe("Ces éléments sont ceux retenus pour le calcul.");
    expect(hypothesisIntro([{ toConfirm: true }])).toContain("à confirmer");
    const lines = buildDisplayedHypotheses({
      opco: [{ label: "AKTO", count: 19 }],
      days: 7,
      companions: 1,
      transportPerParticipant: 250,
      transportQuoted: false,
      programmePerParticipant: 989,
      dateSouhaitee: "mars 2027",
    });
    expect(lines.map((line) => line.label)).toEqual(["Répartition des OPCO", "Durée", "Accompagnateurs", "Coût du programme", "Transport", "Date souhaitée"]);
    expect(lines.find((line) => line.label === "Transport")?.toConfirm).toBe(true);
    expect(lines.find((line) => line.label === "Date souhaitée")?.value).toBe("mars 2027");
  });
});

describe("échantillons Tunon, valeurs du moteur inchangées", () => {
  it("Montréal : le moteur actuel, pas les montants d’un autre barème", () => {
    const data = tunonMontrealSample();
    const split = mobilityBudgetSplit(data.kpis.referentTotal, data.kpis.reinjected, data.kpis.montantConserve);
    expect(data.kpis.coutParEtudiant).toBe(1709);
    expect(data.kpis.coutBrut).toBe(27344);
    expect(data.kpis.apprentiTotal).toBe(22740);
    expect(data.kpis.referentTotal).toBe(8000);
    expect(data.kpis.montantConserve).toBe(1750);
    expect(data.kpis.reinjected).toBe(4604);
    expect(split.organisationBalance).toBe(1646);
    expect(data.kpis.racAvg).toBe(0);
    expect(split.total).toBe(split.allocatedToStay + split.reservedForCompanions + split.organisationBalance);
    expect(data.kpis.confidence).toMatchObject({ level: "high", label: "Confiance élevée" });
    expect(data.opco.every((row) => !row.rulePendingReason)).toBe(true);
    const mobilites = data.opco.find((row) => row.id === "opco_mobilites");
    expect(mobilites?.apprenti).toBe(740);
    expect(mobilites?.ceilingLabel).toBe("2 000 € HT à l’international");
    const akto = data.opco.find((row) => row.id === "akto");
    expect(akto?.remaining).toBe(209);
  });

  it("Séville : financement AKTO inchangé, coût catalogue 1 239 €", () => {
    const data = tunonSevilleSample();
    const split = mobilityBudgetSplit(data.kpis.referentTotal, data.kpis.reinjected, data.kpis.montantConserve);
    expect(data.kpis.coutParEtudiant).toBe(1239);
    expect(data.kpis.coutBrut).toBe(23541);
    expect(data.kpis.apprentiTotal).toBe(19000);
    expect(data.kpis.referentTotal).toBe(9500);
    expect(data.kpis.montantConserve).toBe(1750);
    expect(data.kpis.reinjected).toBe(4541);
    expect(split.organisationBalance).toBe(3209);
    expect(data.kpis.racAvg).toBe(0);
    expect(data.kpis.confidence.label).toBe("Confiance élevée");
    expect(data.meta.dateSouhaitee).toBe("mars 2027");
  });

  it("ajoute la masterclass Halifax au programme, pas au montant OPCO au réel", () => {
    expect(destinationAddonAmount("Montréal", false, 16)).toBeNull();
    expect(destinationAddonAmount("Séville", true, 30)).toBeNull();
    expect(destinationAddonAmount("Montréal", true, 16)?.amount).toBe(20);
    expect(destinationAddonAmount("Montréal", true, 25)?.amount).toBe(20);
    expect(destinationAddonAmount("Montréal", true, 26)?.amount).toBe(15);
    expect(HALIFAX_MASTERCLASS_LABEL).toBe("Masterclass de négociation Halifax Consulting (certificat Halifax, à valoriser sur LinkedIn)");
    expect(HALIFAX_MASTERCLASS_LABEL).not.toMatch(/diplôme/i);
    const data = tunonMontrealSample({ masterclass: true });
    expect(data.meta.programmePerParticipant).toBe(1059);
    expect(data.meta.addon).toEqual({ label: HALIFAX_MASTERCLASS_LABEL, amount: 20 });
    expect(data.kpis.coutParEtudiant).toBe(1079 + 650);
    expect(data.kpis.coutBrut).toBe(16 * (1079 + 650));
    expect(data.kpis.apprentiTotal).toBe(22740);
    expect(data.opco.find((row) => row.id === "opco_mobilites")?.apprenti).toBe(740);
    expect(data.opco.find((row) => row.id === "akto")?.apprenti).toBe(1500);
    expect(data.opco.find((row) => row.id === "ep")?.apprenti).toBe(1000);
    expect(data.kpis.referentTotal).toBe(8000);
    expect(data.kpis.montantConserve).toBe(1750);
    expect(data.kpis.reinjected).toBe(4924);
    expect(data.kpis.referentTotal - data.kpis.reinjected - data.kpis.montantConserve).toBe(1326);
    expect(data.kpis.racAvg).toBe(0);
  });
});
