import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";

const page = readFileSync(resolve("src/app/reglement-concours-photo/page.tsx"), "utf8");
const config = readFileSync(resolve("next.config.ts"), "utf8");
const footer = readFileSync(resolve("src/components/Footer.tsx"), "utf8");

describe("règlement du concours photo", () => {
  it("retire les marqueurs de travail et publie le lot unique au choix", () => {
    expect(page).not.toMatch(/À ARBITRER|À CONFIRMER|Version proposée|Point à confirmer|à valider|Fujifilm|Instax|150 €|We Love Green|25 € TTC/);
    expect(page).toContain("Concours de Noël AMI Panorama – La pépite de ta mobilité");
    expect(page).toContain("Règlement du 3 décembre 2026");
    expect(page).toContain("Grand Theft Auto VI");
    expect(page).toContain("édition Standard");
    expect(page).toContain("PlayStation 5 ou Xbox Series X|S");
    expect(page).toContain("Aucune valeur en euros");
    expect(page).toContain("carte cadeau Fnac");
    expect(page).toContain("50 € TTC");
    expect(page).not.toMatch(/79,99|valeur indicative|valeur maximale|valeur globale|dotation totale|100 € TTC/);
    expect(page).toContain("18 ans révolus");
    expect(page).toContain("étudiant ou alternant");
    expect(page).toContain("mobilité à l’étranger");
    expect(page).toContain("S’abonner au compte Instagram");
    expect(page).toContain("deux (2) amis alternants");
    expect(page).toContain("Repartager le post du jeu-concours en story Instagram");
    expect(page).toContain("20 décembre 2026 à 23 h 59");
    expect(page).toContain("7 janvier 2027");
    expect(page).toContain("Un seul gagnant");
    expect(page).toContain("France métropolitaine");
    expect(page).toContain('const RULES_PATH = "/reglement-concours-photo"');
    expect(page).toContain("https://amipanorama.com${RULES_PATH}");
  });

  it("publie la page dans le sitemap, le footer et la redirection courte", () => {
    expect(sitemap().map((entry) => entry.url)).toContain(
      "https://amipanorama.com/reglement-concours-photo",
    );
    expect(sitemap().map((entry) => entry.url)).not.toContain("https://amipanorama.com/concours-photo");
    expect(footer).toContain('href: "/reglement-concours-photo"');
    expect(config).toContain('source: "/concours-photo"');
    expect(config).toContain('destination: "/reglement-concours-photo"');
    expect(config).toContain("permanent: true");
  });
});
