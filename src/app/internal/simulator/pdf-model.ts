import type { SimResult } from "@/lib/simulator/engine";
import { explainFunding, SIMULATION_OPCO_BY_ID } from "@/lib/simulator/opco-config";
import { accentMonths, confidenceForPdf, unverifiedRuleReason, type PdfConfidence } from "@/lib/simulator/pdf-clarity";
import type { SimulationData } from "./SimulationDocument";

export interface SimulationPdfInput {
  etablissement: string;
  referent: string;
  email: string;
  destination: string;
  dateSouhaitee: string;
  generatedAt: string;
  nights: number;
  companions?: number;
  /** Prix du programme hors option. */
  programme: number;
  /** Option ajoutée au programme, déjà comprise dans le résultat du moteur. */
  addon?: { label: string; amount: number };
  transport: number;
  transportQuoted?: boolean;
  programmeConfirmed?: boolean;
  destinationNote?: string;
  durationNote?: string;
  provisionalNote?: string;
  destinationZone: "europe" | "international";
  aktoContractMode: "miseADisposition" | "miseEnVeille";
  aktoTrainingLevel: "postBac" | "bacOrBelow";
  afdasTrainingLevel: "postBac" | "bacOrBelow";
  atlasContractMode: "miseADisposition" | "miseEnVeille";
  epContractMode: "miseADisposition" | "miseEnVeille";
  inEuropeanUnion?: boolean;
  result: SimResult;
  confidence: PdfConfidence;
  assumptions?: SimulationData["assumptions"];
}

/** Données du PDF expert. Les montants viennent du moteur, sans recalcul. */
export function buildSimulationPdfData(input: SimulationPdfInput): SimulationData {
  const { result } = input;
  const reasons = result.perOpco.flatMap((line) => {
    const reason = unverifiedRuleReason(line.id);
    return reason ? [reason] : [];
  });
  return {
    meta: {
      etablissement: input.etablissement,
      referent: input.referent,
      email: input.email,
      destination: input.destination,
      dateSouhaitee: accentMonths(input.dateSouhaitee),
      generatedAt: accentMonths(input.generatedAt),
      students: result.totalStudents,
      days: input.nights + 1,
      companions: input.companions,
      destinationNote: input.destinationNote,
      durationNote: input.durationNote,
      provisionalNote: input.provisionalNote,
      transportPerParticipant: input.transport,
      transportQuoted: input.transportQuoted ?? false,
      programmePerParticipant: input.programme,
      programmeConfirmed: input.programmeConfirmed ?? false,
      addon: input.addon,
    },
    kpis: {
      racAvg: result.racAvg,
      financementsMobilisables: result.apprentiTotal + result.reinjected,
      montantConserve: result.keptTotal,
      coutBrut: result.totalCostAll,
      coutParEtudiant: result.totalCostPerStudent,
      apprentiTotal: result.apprentiTotal,
      referentTotal: result.referentTotal,
      reinjected: result.reinjected,
      racFinalTotal: result.racFinalTotal,
      confidence: confidenceForPdf(input.confidence, reasons),
    },
    opco: result.perOpco.map((line) => {
      const explanation = explainFunding(line.id, {
        calendarDays: input.nights + 1,
        destinationZone: input.destinationZone,
        aktoContractMode: input.aktoContractMode,
        aktoTrainingLevel: input.aktoTrainingLevel,
        afdasTrainingLevel: input.afdasTrainingLevel,
        atlasContractMode: input.atlasContractMode,
        epContractMode: input.epContractMode,
        inEuropeanUnion: input.inEuropeanUnion,
        amount: line.apprentiTheoreticalAmount,
      });
      return {
        id: line.id,
        label: line.label,
        count: line.count,
        apprenti: line.apprentiAmount,
        referent: line.referentAmount,
        how: explanation.how,
        condition: explanation.condition,
        toConfirm: line.status === "to_confirm",
        remaining: line.racStudent,
        source: SIMULATION_OPCO_BY_ID[line.id]?.source,
        rulePendingReason: unverifiedRuleReason(line.id) ?? undefined,
        ceilingLabel: line.id === "opco_mobilites"
          ? input.destinationZone === "europe" ? "1 500 € HT en Europe" : "2 000 € HT à l’international"
          : undefined,
      };
    }),
    assumptions: input.assumptions,
  };
}
