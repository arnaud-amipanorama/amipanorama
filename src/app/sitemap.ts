import type { MetadataRoute } from "next";

const BASE = "https://amipanorama.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1.0, freq: "weekly" },
    { path: "/destinations", priority: 0.9, freq: "monthly" },
    { path: "/notre-programme", priority: 0.9, freq: "monthly" },
    { path: "/global-weeks", priority: 0.9, freq: "weekly" },
    { path: "/global-weeks/simulateur", priority: 0.8, freq: "monthly" },
    { path: "/a-propos", priority: 0.7, freq: "monthly" },
    { path: "/contact", priority: 0.8, freq: "monthly" },
    { path: "/rendez-vous", priority: 0.6, freq: "monthly" },
    // /services n'est plus une page : elle redirige (308) vers /notre-programme.
    // La déclarer ici revenait à proposer une redirection à l'indexation.
    { path: "/mentions-legales", priority: 0.2, freq: "yearly" },
    { path: "/politique-de-confidentialite", priority: 0.2, freq: "yearly" },
    { path: "/politique-cookies", priority: 0.2, freq: "yearly" },
    { path: "/conditions-generales", priority: 0.2, freq: "yearly" },
    { path: "/reglement-concours-photo", priority: 0.3, freq: "yearly" },
  ];

  const pages: MetadataRoute.Sitemap = routes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));

  const citizenshipLanguages = {
    fr: `${BASE}/citoyennete-europeenne`,
    en: `${BASE}/en/european-citizenship`,
    "x-default": `${BASE}/citoyennete-europeenne`,
  };

  const citizenship: MetadataRoute.Sitemap = (["fr", "en"] as const).map((locale) => ({
    url: citizenshipLanguages[locale],
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
    alternates: { languages: citizenshipLanguages },
  }));

  return [...pages, ...citizenship];
}
