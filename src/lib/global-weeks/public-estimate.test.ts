import { describe, expect, it } from "vitest";
import { fundingExamplePhrase, globalWeeksFundingExample } from "@/data/globalWeeks";
import {
  FUNDED_FOOTNOTE,
  FUNDED_TITLE,
  PUBLIC_DESTINATIONS,
  REFERENT_MOBILITY_NOTE,
  SIMULATOR_INTRO,
  estimateGroupMobility,
  estimatePublicMobility,
  estimateSummary,
} from "./public-estimate";

const base = {
  destination: "Montréal",
  days: 8,
  opcoId: "akto",
  participants: 1,
} as const;

const coveredWording = /pris en charge|prend en charge|prise en charge/i;

describe("simulateur public", () => {
  it("estime un alternant seul avec son OPCO, sans le budget référent mobilité", () => {
    const estimate = estimatePublicMobility({ ...base, mode: "individuel", status: "alternant" });
    expect(estimate.participants).toBe(1);
    expect(estimate.stayEuros).toBe(1059 + 650);
    expect(estimate.apprenticeEuros).toBe(1500);
    expect(estimate.fundingEuros).toBe(1500);
    // Avant : 209 € du forfait référent (500 €) complétaient le financement jusqu’à 1 709 € et ramenaient le reste à charge à 0 €.
    expect(estimate.remainderEuros).toBe(209);
    expect(estimate.stayEuros).toBe((estimate.fundingEuros ?? 0) + estimate.remainderEuros);
    expect(estimate.title).toBe(FUNDED_TITLE);
    expect(estimate.footnote).toBe(FUNDED_FOOTNOTE);
    expect(estimate.text).toContain("D’après nos informations");
    expect(estimate.text).toContain("209");
    expect(estimate.text).not.toContain("financement mobilité");
    expect(estimate.text).not.toMatch(coveredWording);
    expect(`${estimate.title} ${estimate.text}`).not.toMatch(/garant|vérifi|pas automatique|sans garantir/i);
    expect(estimate.referentNote).toBe(REFERENT_MOBILITY_NOTE);
    expect(estimate.watchNote).toContain("nos informations");
    expect(estimate.watchNote).toContain("OPCO");
  });

  it("aligne Montréal, 8 jours, OPCO non identifié, sur l’exemple du site", () => {
    const estimate = estimatePublicMobility({ ...base, mode: "individuel", status: "alternant", opcoId: null });
    expect(estimate.stayEuros).toBe(1709);
    expect(estimate.apprenticeEuros).toBe(705);
    expect(estimate.fundingEuros).toBe(705);
    // Uniformation hors UE ne compte plus le billet dans la moyenne des OPCO privés : 770 € deviennent 705 €.
    expect(estimate.remainderEuros).toBe(1004);
    expect(estimate.remainderEuros).toBe(globalWeeksFundingExample.remainingEuros);
    expect(estimate.stayEuros).toBe((estimate.apprenticeEuros ?? 0) + estimate.remainderEuros);
    expect(estimate.text).toContain(new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(1004));
    expect(estimate.text).not.toContain("940");
    expect(estimate.text).not.toContain("financement mobilité");
    expect(fundingExamplePhrase()).toBe(`environ ${new Intl.NumberFormat("fr-FR").format(1000)} € pour Montréal, hébergement avec petits-déjeuners`);
  });

  it("décrit le budget référent mobilité hors calcul", () => {
    const estimate = estimatePublicMobility({ ...base, mode: "individuel", status: "alternant", opcoId: null });
    expect(estimate.referentNote).toContain("D’après nos informations");
    expect(estimate.referentNote).toContain("jusqu’à environ 500 €");
    expect(estimate.referentNote).toContain("n’est pas inclus dans ce calcul");
    expect(estimate.referentNote).toContain("budget pour accompagner ton école");
    expect(estimate.referentNote).toContain("peut aussi t’aider");
    expect(estimate.referentNote).not.toMatch(coveredWording);
    expect(estimate.referentNote).not.toMatch(/vérifi/i);
    expect(estimate.referentNote?.toLowerCase()).not.toContain("auprès de ton opco");
    expect(estimate.referentNote?.toLowerCase()).not.toContain("auprès de votre opco");
    expect(estimate.referentNote).not.toMatch(/versera|t’accordera/i);
    expect(estimateSummary(estimate)).toContain(REFERENT_MOBILITY_NOTE);
    expect(estimateSummary(estimate)).not.toContain("Part de financement mobilité");
    expect(estimateSummary(estimate)).not.toMatch(coveredWording);
  });

  it("ne présente pas une aide OPCO comme acquise pour un étudiant", () => {
    const estimate = estimatePublicMobility({ ...base, mode: "individuel", status: "etudiant", opcoId: null });
    expect(estimate.fundingEuros).toBeNull();
    expect(estimate.referentNote).toBeNull();
    expect(estimate.remainderEuros).toBe(estimate.stayEuros);
    expect(estimate.text).toContain(fundingExamplePhrase());
    expect(estimate.text).toContain("AMI Panorama monte le dossier avec toi");
    expect(estimateSummary(estimate)).not.toContain("500 €");
  });

  it("estime un groupe sans contribution du CFA dans le reste à charge", () => {
    const estimate = estimatePublicMobility({ ...base, mode: "groupe", status: "alternant", participants: 12 });
    expect(estimate.participants).toBe(12);
    expect(estimate.apprenticeEuros).toBe(1500);
    expect(estimate.fundingEuros).toBe(1500);
    expect(estimate.remainderEuros).toBe(209);
    expect(estimate.text).toContain("par personne");
    const summary = estimateSummary(estimate);
    expect(summary).toContain("de groupe");
    expect(summary).toContain("AKTO");
    expect(summary).toContain("12");
    expect(summary).toContain("Financement indicatif : 1500 €");
    expect(summary).toContain("Reste à charge indicatif : 209 €");
    expect(globalWeeksFundingExample.remainingEuros).toBe(1004);
    expect(globalWeeksFundingExample.editorialRemainingEuros).toBe(1000);
    expect(fundingExamplePhrase()).not.toContain("1004");
  });

  it("calcule le reste à charge des autres destinations sans le forfait référent", () => {
    const cases = [
      ["Séville", 1239, 470, 769],
      ["Londres", 1569, 417, 1152],
      ["New York", 2239, 741, 1498],
      ["Rome", 1209, 455, 754],
      ["Milan", 1429, 445, 984],
      ["Miami", 2139, 741, 1398],
      ["Malte", 1409, 455, 954],
      ["Maroc", 1309, 495, 814],
      ["Berlin", 1589, 445, 1144],
      ["Séoul", 2489, 816, 1673],
    ] as const;
    for (const [destination, stay, apprentice, remainder] of cases) {
      const estimate = estimatePublicMobility({ ...base, mode: "individuel", status: "alternant", destination, opcoId: null });
      expect(estimate.stayEuros).toBe(stay);
      expect(estimate.apprenticeEuros).toBe(apprentice);
      expect(estimate.fundingEuros).toBe(apprentice);
      expect(estimate.remainderEuros).toBe(remainder);
      expect(estimate.remainderEuros).toBe(stay - apprentice);
    }
  });

  it("ne fige pas Montréal sur 8 jours quand la durée change", () => {
    const week = estimatePublicMobility({ ...base, mode: "individuel", status: "alternant", opcoId: null, days: 7 });
    const twoWeeks = estimatePublicMobility({ ...base, mode: "individuel", status: "alternant", opcoId: null, days: 14 });
    expect(week.apprenticeEuros).toBe(649);
    expect(week.remainderEuros).toBe(1060);
    expect(twoWeeks.apprenticeEuros).toBe(740);
    expect(twoWeeks.remainderEuros).toBe(1329);
    expect(week.remainderEuros).toBe((week.stayEuros) - (week.apprenticeEuros ?? 0));
    expect(twoWeeks.remainderEuros).toBe(twoWeeks.stayEuros - (twoWeeks.apprenticeEuros ?? 0));
  });
});

const banned = /prend en charge|pris en charge|prise en charge|pas automatique|sans garantir|—/i;

describe("corrections de barème", () => {
  it("explique la mobilité sans les formulations interdites", () => {
    expect(SIMULATOR_INTRO).toContain("Une mobilité");
    expect(SIMULATOR_INTRO).toContain("AMI Panorama");
    expect(SIMULATOR_INTRO).toContain("D’après nos informations");
    expect(`${SIMULATOR_INTRO} ${FUNDED_TITLE} ${FUNDED_FOOTNOTE}`).not.toMatch(banned);
    expect(FUNDED_FOOTNOTE).toBe("*Dans la majorité des cas, par l’OPCO de ton entreprise.");
    expect(PUBLIC_DESTINATIONS.map((item) => item.city)).toEqual(expect.arrayContaining(["Rome", "Milan", "Malte", "Berlin", "Miami", "Maroc", "Séoul"]));
    expect(PUBLIC_DESTINATIONS).toHaveLength(11);
  });

  it("applique le barème ATLAS d’avant le 1er avril 2026, plafonné au prix du séjour", () => {
    const seville = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "atlas", participants: 1,
      contractDate: "before_april_2026", contractStatus: "salaire_maintenu",
    });
    const montreal = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Montréal", days: 8, opcoId: "atlas", participants: 1,
      contractDate: "before_april_2026", contractStatus: "salaire_maintenu",
    });
    expect(seville.apprenticeEuros).toBe(1239);
    expect(seville.remainderEuros).toBe(0);
    expect(seville.title).toBe(FUNDED_TITLE);
    expect(montreal.apprenticeEuros).toBe(1709);
    expect(montreal.remainderEuros).toBe(0);
    expect(`${seville.title} ${seville.text} ${montreal.text}`).not.toMatch(banned);
  });

  it("laisse ATLAS à 0 € sous 15 jours pour un contrat signé à partir du 1er avril 2026, sans dire éligible", () => {
    const estimate = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "atlas", participants: 1,
      contractDate: "from_april_2026", contractStatus: "salaire_maintenu",
    });
    expect(estimate.apprenticeEuros).toBe(0);
    expect(estimate.fundingEuros).toBe(0);
    expect(estimate.remainderEuros).toBe(1239);
    expect(`${estimate.title} ${estimate.text}`).not.toMatch(/éligible/i);
    expect(estimate.title).not.toContain("financé en grande partie");
    expect(estimate.footnote).toBeNull();
    expect(estimate.text).toContain("15 jours");
    expect(estimate.referentNote).toContain("500");
  });

  it("n’applique pas la règle 2026 d’OPCO Mobilités à un contrat signé en 2025", () => {
    const signed2025 = estimatePublicMobility({
      ...base, mode: "individuel", status: "alternant", opcoId: "opco_mobilites", contractDate: "signed_2025",
    });
    const from2026 = estimatePublicMobility({
      ...base, mode: "individuel", status: "alternant", opcoId: "opco_mobilites", contractDate: "from_january_2026", contractStatus: "salaire_maintenu",
    });
    expect(signed2025.apprenticeEuros).toBe(0);
    expect(from2026.apprenticeEuros).toBe(740);
    expect(signed2025.title).not.toMatch(/éligible/i);
    expect(signed2025.text).toContain("2025");
  });

  it("ne compte pas le transport OPCO Santé ni le transport Uniformation hors UE", () => {
    const sante = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "New York", days: 8, opcoId: "opco_sante", participants: 1,
    });
    const uniformation = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Montréal", days: 8, opcoId: "uniformation", participants: 1,
    });
    const uniformationUe = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "uniformation", participants: 1,
    });
    const londres = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Londres", days: 8, opcoId: "uniformation", participants: 1,
    });
    expect(sante.apprenticeEuros).toBe(90);
    expect(uniformation.apprenticeEuros).toBe(90);
    expect(londres.apprenticeEuros).toBe(90);
    expect(uniformationUe.apprenticeEuros).toBe(340);
    expect(sante.title).not.toMatch(/éligible/i);
  });

  it("applique le statut du contrat : AKTO suspendu est plus haut, OPCO EP suspendu est plus bas sur 8 jours", () => {
    const aktoMaintenu = estimatePublicMobility({
      ...base, mode: "individuel", status: "alternant", contractStatus: "salaire_maintenu",
    });
    const aktoSuspendu = estimatePublicMobility({
      ...base, mode: "individuel", status: "alternant", contractStatus: "contrat_suspendu",
    });
    const epMaintenu = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "ep", participants: 1, contractStatus: "salaire_maintenu",
    });
    const epSuspendu = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "ep", participants: 1, contractStatus: "contrat_suspendu",
    });
    const epInconnu = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Séville", days: 8, opcoId: "ep", participants: 1, contractStatus: "inconnu",
    });
    expect(aktoMaintenu.apprenticeEuros).toBe(1500);
    expect(aktoSuspendu.apprenticeEuros).toBe(1709);
    expect(epMaintenu.apprenticeEuros).toBe(1000);
    expect(epSuspendu.apprenticeEuros).toBe(600);
    expect(epInconnu.apprenticeEuros).toBe(600);
    expect(aktoMaintenu.text).not.toContain("plus prudent");
  });

  it("ne donne pas la moyenne des OPCO privés à un apprenti du secteur public", () => {
    const publicSector = estimatePublicMobility({
      ...base, mode: "individuel", status: "alternant", opcoId: "cnfpt",
    });
    expect(publicSector.apprenticeEuros).toBe(0);
    expect(publicSector.opcoLabel).toContain("CNFPT");
    expect(`${publicSector.title} ${publicSector.text}`).not.toMatch(/éligible/i);
    expect(publicSector.apprenticeEuros).not.toBe(770);
    expect(publicSector.apprenticeEuros).not.toBe(705);
  });

  it("accepte une durée libre et une destination du catalogue", () => {
    const rome = estimatePublicMobility({
      mode: "individuel", status: "alternant", destination: "Rome", days: 10, opcoId: "akto", participants: 1, contractStatus: "salaire_maintenu",
    });
    expect(rome.days).toBe(10);
    expect(rome.stayEuros).toBe(1109 + 220);
    expect(rome.apprenticeEuros).toBe(1000);
  });

  it("estime un groupe avec un total et le détail par OPCO, sans le forfait référent", () => {
    const group = estimateGroupMobility({
      destination: "Séville",
      days: 8,
      lines: [
        { opcoId: "atlas", count: 2, contractDate: "before_april_2026", contractStatus: "salaire_maintenu" },
        { opcoId: "atlas", count: 1, contractDate: "from_april_2026", contractStatus: "salaire_maintenu" },
        { opcoId: "opco_sante", count: 4 },
      ],
    });
    expect(group.apprentices).toBe(7);
    expect(group.stayPerPersonEuros).toBe(1239);
    expect(group.lines[0].fundingPerPersonEuros).toBe(1239);
    expect(group.lines[0].fundingTotalEuros).toBe(2478);
    expect(group.lines[1].fundingPerPersonEuros).toBe(0);
    expect(group.lines[2].fundingPerPersonEuros).toBe(90);
    expect(group.totalFundingEuros).toBe(2478 + 360);
    expect(group.totalRemainderEuros).toBe(0 + 1239 + (1239 - 90) * 4);
    expect(group.totalFundingEuros).not.toBe(group.totalFundingEuros + 500 * 7);
    expect(group.referentNote).toContain("Le CFA reste libre de l’usage de son budget");
    expect(`${group.title} ${group.text} ${group.referentNote}`).not.toMatch(/réinject|réinvest/i);
    expect(`${group.title} ${group.text}`).not.toMatch(banned);
    expect(group.lines[1].fundingPerPersonEuros).toBe(0);
  });
});
