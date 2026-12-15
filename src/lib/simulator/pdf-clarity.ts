import { SIMULATION_OPCO_BY_ID } from "./opco-config";

export type PdfConfidence = { level: "high" | "medium" | "low"; label: string; desc: string };

const MONTHS: Record<string, string> = {
  fevrier: "février",
  aout: "août",
  decembre: "décembre",
};

/** Mois français accentués, y compris quand la saisie omet l’accent. */
export function accentMonths(text: string): string {
  return text.replace(/\b(fevrier|aout|decembre)\b/gi, (word) => {
    const accented = MONTHS[word.toLowerCase()];
    if (word === word.toUpperCase()) return accented.toLocaleUpperCase("fr-FR");
    if (word[0] === word[0].toUpperCase()) return accented[0].toLocaleUpperCase("fr-FR") + accented.slice(1);
    return accented;
  });
}

/**
 * Règle encore marquée « à vérifier » dans la config (notes), pas une simple
 * pièce de dossier. Retourne une phrase sans majuscule, ou null.
 */
export function unverifiedRuleReason(opcoId: string): string | null {
  const config = SIMULATION_OPCO_BY_ID[opcoId];
  if (!config?.notes || !/à vérifier/i.test(config.notes)) return null;
  const known: Record<string, string> = {
    opco_mobilites_before_202601: "le forfait historique d’OPCO Mobilités pour les contrats antérieurs à 2026 reste à confirmer",
    atlas_before_202604: "les plafonds ATLAS des contrats signés avant avril 2026 restent à confirmer",
    opco_sante: "le transport OPCO Santé au réel reste à confirmer et n’est pas chiffré dans ce calcul",
    cnfpt: "les aides du secteur public, hors coût de formation, restent à confirmer",
  };
  return known[opcoId] ?? `une règle de ${config.label} reste à confirmer`;
}

/** Ne laisse pas « Confiance élevée » quand une règle utilisée est encore à confirmer. */
export function confidenceForPdf<T extends PdfConfidence>(base: T, reasons: string[]): T {
  const unique = [...new Set(reasons.map((reason) => reason.trim()).filter(Boolean))];
  if (unique.length === 0 || base.level !== "high") return base;
  const body = unique.join(" ; ");
  return { ...base, level: "medium", label: "Confiance moyenne", desc: `${body.charAt(0).toUpperCase()}${body.slice(1)}.` };
}

/** Reformule les tournures interdites dans le PDF, sans toucher aux montants. */
export function pdfSafe(text: string): string {
  const replaced = text
    .replace(
      /Ce montant n[’']est pas une prise en charge garantie\.?\s*Il sera remplacé par le calcul exact dès que l[’']OPCO de chaque participant sera connu\.?/gi,
      "Ce montant sera remplacé par le calcul exact dès que l’OPCO de chaque participant sera connu.",
    )
    .replace(/Aucun financement n[’']est garanti\.?/gi, "Les montants restent soumis à validation par les OPCO.")
    .replace(/ne garantit aucun montant de financement/gi, "ne se substitue pas à la validation des OPCO")
    .replace(/n[’']est pas une prise en charge garantie\.?/gi, "sera précisé avec l’OPCO de chaque participant.")
    .replace(/Ce n[’']est pas une prise en charge garantie\.?/gi, "Il sera précisé avec l’OPCO concerné.")
    .replace(/pas une prise en charge garantie/gi, "une estimation en attendant l’OPCO de chaque participant")
    .replace(/accord de prise en charge/gi, "accord de financement")
    .replace(/prises en charge définitives/gi, "financements définitifs")
    .replace(/Certaines prises en charge/g, "Certains financements")
    .replace(/certaines prises en charge/g, "certains financements")
    .replace(/\bla prise en charge\b/gi, "le financement")
    .replace(/\bprises en charge\b/gi, "financements")
    .replace(/\bprise en charge\b/gi, "financement")
    .replace(/\bpris en charge\b/gi, "financé")
    .replace(/\bprend en charge\b/gi, "finance")
    .replace(/pas automatique/gi, "à valider avec votre OPCO")
    .replace(/n[’']est automatique/gi, "dépend du forfait de votre OPCO")
    .replace(/sans garantir/gi, "avec validation des OPCO")
    .replace(/réinjection/gi, "affectation au séjour")
    .replace(/réinjectée/gi, "affectée au séjour")
    .replace(/réinjecté/gi, "affecté au séjour")
    .replace(/réinvesti/gi, "affecté")
    .replace(/redistribuée/gi, "affectée au séjour")
    .replace(/redistribué/gi, "affecté au séjour")
    .replace(/\bredistribue\b/gi, "affecte au séjour")
    .replace(/\bgarantit\b/gi, "confirme")
    .replace(/\bgarantie\b/gi, "confirmation")
    .replace(/\bgaranties\b/gi, "confirmations")
    .replace(/\bgaranti\b/gi, "confirmé")
    .replace(/\bgarantis\b/gi, "confirmés")
    .replace(/chambre de commerce(?: et d[’']industrie)?/gi, "votre OPCO");
  return accentMonths(replaced).replace(/\s{2,}/g, " ").replace(/\s+([.,;])/g, "$1");
}

export function racSubtitle(reachedZero: boolean): string {
  return reachedZero
    ? "atteint avec le financement de votre OPCO et la part du budget mobilité que vous choisissez d’affecter au séjour"
    : "après le financement de votre OPCO et la part du budget mobilité que vous choisissez d’affecter au séjour";
}

export function transportIncludedNote(quoted: boolean): string {
  return quoted
    ? "vols ou transport inclus, selon le devis communiqué"
    : "vols ou transport estimés inclus, tarif groupe, à confirmer par devis";
}

/** Libellé du vol dans la décomposition du coût. Le montant est toujours affiché à côté. */
export function flightCostLabel(quoted: boolean): string {
  return quoted ? "Vol ou transport par participant, selon le devis" : "Vol estimé par participant";
}

export function flightCostCaption(quoted: boolean): string {
  return quoted
    ? "Ce transport est inclus dans le coût par participant."
    : "Ce vol est une estimation, tarif groupe. Il est inclus dans le coût par participant et reste à confirmer par devis.";
}

export function gapBeforeMobilityLine(amount: string, remaining: number, groupCovered: boolean): string {
  if (Math.round(remaining) === 0) {
    return `Écart avant budget mobilité : ${amount} par participant. Le forfait de votre OPCO couvre le coût estimé du séjour.`;
  }
  if (groupCovered) {
    return `Écart avant budget mobilité : ${amount} par participant, couvert ensuite par le budget mobilité du CFA (voir synthèse)`;
  }
  return `Écart avant budget mobilité : ${amount} par participant. La synthèse indique la part du budget mobilité du CFA affectée au séjour.`;
}

export function mobilitesStayCopy(retained: string, ceilingLabel: string): { how: string; condition: string } {
  return {
    how: `${retained} sont retenus pour ce séjour, au titre des frais de transport, d’hébergement et de restauration supportés par le CFA.`,
    condition: `Ce montant est celui retenu pour ce séjour. Le plafond est de ${ceilingLabel}. Le calcul reste dans ce plafond. Une mobilité par alternant et par contrat, avec une convention signée.`,
  };
}

export interface PdfAssumptionLine {
  label: string;
  value: string;
  detail?: string;
  toConfirm: boolean;
  provisional?: boolean;
}

export function hypothesisIntro(lines: { toConfirm?: boolean; provisional?: boolean }[]): string {
  const marked = lines.some((line) => line.toConfirm || line.provisional);
  if (!marked) return "Ces éléments sont ceux retenus pour le calcul.";
  return "Ces éléments sont ceux retenus pour le calcul. Les lignes marquées « à confirmer » correspondent à une estimation ou à une information encore à préciser.";
}

function euros(n: number): string {
  return `${Math.round(n).toLocaleString("fr-FR")} €`;
}

export function buildDisplayedHypotheses(input: {
  opco: { label: string; count: number }[];
  days: number;
  durationNote?: string;
  companions?: number;
  transportPerParticipant?: number;
  transportQuoted?: boolean;
  programmePerParticipant?: number;
  programmeConfirmed?: boolean;
  addon?: { label: string; amount: number };
  dateSouhaitee: string;
  extra?: PdfAssumptionLine[];
}): PdfAssumptionLine[] {
  const lines: PdfAssumptionLine[] = [];
  if (input.opco.length > 0) {
    lines.push({
      label: "Répartition des OPCO",
      value: input.opco.map((row) => `${row.count} ${row.label}`).join(", "),
      toConfirm: false,
    });
  }
  lines.push({
    label: "Durée",
    value: `${input.days} jour${input.days > 1 ? "s" : ""}`,
    detail: input.durationNote,
    toConfirm: Boolean(input.durationNote),
  });
  if (input.companions !== undefined) {
    lines.push({
      label: "Accompagnateurs",
      value: input.companions === 0 ? "Aucun accompagnateur" : `${input.companions} accompagnateur${input.companions > 1 ? "s" : ""}`,
      toConfirm: false,
    });
  }
  if (input.programmePerParticipant !== undefined) {
    lines.push({
      label: "Coût du programme",
      value: `${euros(input.programmePerParticipant)} par participant`,
      detail: input.programmeConfirmed ? "Montant que vous avez saisi." : "Tarif indicatif pour cette durée. Le prix définitif dépend de la période, du nombre de participants et des prestations.",
      toConfirm: !input.programmeConfirmed,
    });
  }
  if (input.addon && input.addon.amount > 0) {
    lines.push({
      label: "Option",
      value: `${euros(input.addon.amount)} par participant`,
      detail: input.addon.label,
      toConfirm: false,
    });
  }
  const quoted = input.transportQuoted === true;
  lines.push({
    label: "Transport",
    value: input.transportPerParticipant !== undefined ? `${euros(input.transportPerParticipant)} par participant` : "Tarif groupe estimé",
    detail: quoted
      ? "Montant issu du devis communiqué. Il est inclus dans le coût estimé du séjour."
      : "Vols ou transport estimés inclus dans le coût du séjour, tarif groupe, à confirmer par devis.",
    toConfirm: !quoted,
  });
  const date = accentMonths(input.dateSouhaitee.trim());
  lines.push({
    label: "Date souhaitée",
    value: date || "Non renseignée",
    toConfirm: !date,
  });

  for (const extra of input.extra ?? []) {
    if (/transport|durée|date souhaitée|répartition des opco|coût du programme/i.test(extra.label)) continue;
    lines.push({
      ...extra,
      label: pdfSafe(extra.label),
      value: pdfSafe(extra.value),
      detail: extra.detail ? pdfSafe(extra.detail) : undefined,
    });
  }
  return lines;
}

export function mobilityBudgetSplit(referentTotal: number, allocatedToStay: number, reservedForCompanions: number) {
  return {
    total: referentTotal,
    allocatedToStay,
    reservedForCompanions,
    organisationBalance: referentTotal - allocatedToStay - reservedForCompanions,
  };
}
