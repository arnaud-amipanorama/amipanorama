import { describe, expect, it } from "vitest";
import { DESTINATION_PROGRAMS, HALIFAX_PRICE, PRESETS, PROGRAM_NOTICE, findModule, requestHref, requestMessage } from "./programs";

describe("programmes pédagogiques", () => {
  it("n’emploie aucune formulation ni mention interdite", () => {
    const text = JSON.stringify([DESTINATION_PROGRAMS, PRESETS, PROGRAM_NOTICE, HALIFAX_PRICE]);
    expect(text).not.toMatch(/prend en charge|prise en charge|pas automatique|sans garantir|garanti|diplôme|chambre de commerce|FKCCI|\bCAD\b|ELC|Amokrane/i);
  });

  it("propose chaque module de chaque preset dans chaque destination", () => {
    for (const config of Object.values(DESTINATION_PROGRAMS)) {
      for (const preset of PRESETS) {
        expect(preset.days).toHaveLength(5);
        for (const id of preset.days) expect(findModule(config, id)).toBeDefined();
      }
      expect(new Set(config.modules.map((m) => m.id)).size).toBe(config.modules.length);
    }
  });

  it("reconstruit la demande à partir du lien", () => {
    const days = [...PRESETS[3].days];
    const q = new URL(requestHref("Montréal", "negociation", days, true), "https://x.test").searchParams;
    const message = requestMessage(q.get("destination")!, q.get("programme")!, q.get("jours")!, q.get("certificat") === "1");
    expect(message).toContain("Jour 4 : Masterclass négociation");
    expect(message).toContain("Certificat Halifax : oui (+20 €");
    expect(message).toContain("sous réserve de disponibilité");
  });

  it("ignore un lien incohérent", () => {
    expect(requestMessage("Montréal", "classique", "panorama,x,panorama,panorama,panorama", false)).toBe("");
    expect(requestMessage("constructor", "classique", "panorama", false)).toBe("");
    expect(requestMessage("Séoul", "negociation", PRESETS[3].days.join(","), true)).not.toContain("Halifax");
  });
});
