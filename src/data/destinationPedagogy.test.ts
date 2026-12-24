import { describe, expect, it } from "vitest";
import { PEDAGOGY, PEDAGOGY_NOTICE } from "./destinationPedagogy";

const FORBIDDEN = [
  "prend en charge",
  "prise en charge",
  "pas automatique",
  "sans garantir",
  "garanti",
  "chambre de commerce",
];

describe("volet pédagogique des destinations", () => {
  const text = `${PEDAGOGY_NOTICE} ${JSON.stringify(PEDAGOGY)}`.toLowerCase();

  it("n’emploie aucune formulation interdite", () => {
    for (const term of FORBIDDEN) expect(text).not.toContain(term);
  });

  it("détaille les quatre filières pour Montréal et Séoul", () => {
    for (const city of ["Montréal", "Séoul"]) {
      expect(PEDAGOGY[city].map((t) => t.label)).toEqual(["Commerce", "Gestion", "Marketing", "International"]);
    }
  });
});
