import { baseTotals, computeSimulation, resolveKeptTotal } from "@/lib/simulator/engine";
import { defaultEligibleCosts } from "@/lib/simulator/guided-config";
import { COST_DEFAULTS, DESTINATION_TARIFFS, OPCO_BY_ID, destinationAddonAmount, programmeForDestination } from "@/lib/simulator/opco-config";
import type { OpcoConfig } from "@/lib/simulator/types";
import { buildSimulationPdfData } from "./pdf-model";
import type { SimulationData } from "./SimulationDocument";

const HIGH = { level: "high" as const, label: "Confiance élevée", desc: "Calcul principalement fondé sur des règles OPCO documentées." };

function scenario(input: {
  destination: "Montréal" | "Séville";
  days: number;
  dateSouhaitee: string;
  rows: { id: keyof typeof OPCO_BY_ID; count: number }[];
  masterclass?: boolean;
}): SimulationData {
  const nights = input.days - 1;
  const tariff = DESTINATION_TARIFFS[input.destination];
  const participants = input.rows.reduce((sum, row) => sum + row.count, 0);
  const programme = programmeForDestination(input.destination, nights);
  const addon = destinationAddonAmount(input.destination, input.masterclass === true, participants);
  const eligible = defaultEligibleCosts(nights);
  const stay = {
    nights,
    programmeCost: programme + (addon?.amount ?? 0),
    transportCost: tariff.billets,
    accommodationCost: eligible.accommodation,
    mealsCost: eligible.meals,
    otherMobilityCost: eligible.other,
  };
  const rows = input.rows.map((row) => ({ config: OPCO_BY_ID[row.id] as OpcoConfig, count: row.count }));
  const selections = {
    atlasContractMode: "miseADisposition",
    epContractMode: "miseADisposition",
    aktoTrainingLevel: "postBac",
    afdasTrainingLevel: "postBac",
    aktoFunding: `${tariff.zone === "europe" ? "euro" : "international"}_miseADisposition`,
    destinationZone: tariff.zone,
    euTransport: tariff.eu ? "yes" : "no",
  };
  const keptTotal = resolveKeptTotal(
    { kind: "free", keptPerAccompagnant: COST_DEFAULTS.keptPerAccompagnant, accompagnants: 1 },
    baseTotals({ stay, rows, selections }),
  );
  const result = computeSimulation({ stay, rows, keptTotal, selections });
  return buildSimulationPdfData({
    etablissement: "Tunon Strasbourg",
    referent: "",
    email: "",
    destination: input.destination,
    dateSouhaitee: input.dateSouhaitee,
    generatedAt: "15 décembre 2026",
    nights,
    companions: 1,
    programme,
    addon: addon ?? undefined,
    transport: stay.transportCost,
    destinationZone: tariff.zone,
    inEuropeanUnion: tariff.eu,
    aktoContractMode: "miseADisposition",
    aktoTrainingLevel: "postBac",
    afdasTrainingLevel: "postBac",
    atlasContractMode: "miseADisposition",
    epContractMode: "miseADisposition",
    result,
    confidence: HIGH,
  });
}

/** Tunon Strasbourg, Montréal, 16 participants, 8 jours, 1 accompagnateur, février 2027. */
export function tunonMontrealSample(options: { masterclass?: boolean } = {}): SimulationData {
  return scenario({
    destination: "Montréal",
    days: 8,
    dateSouhaitee: "février 2027",
    masterclass: options.masterclass,
    rows: [
      { id: "akto", count: 14 },
      { id: "ep", count: 1 },
      { id: "opco_mobilites", count: 1 },
    ],
  });
}

/** Tunon Strasbourg, Séville, 19 participants AKTO, 7 jours, 1 accompagnateur, mars 2027. */
export function tunonSevilleSample(): SimulationData {
  return scenario({
    destination: "Séville",
    days: 7,
    dateSouhaitee: "mars 2027",
    rows: [{ id: "akto", count: 19 }],
  });
}
