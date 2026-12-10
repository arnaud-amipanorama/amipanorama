import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  calendarDestinations,
  globalWeekSlots2027,
  slotsForDestination,
} from "@/data/globalWeeks";
import {
  applicationToCrmRow,
  applicationToLead,
  parseGlobalWeekApplication,
} from "./application";
import { POST } from "@/app/api/global-weeks/candidature/route";
import { nexusWriteDecision, writeGlobalWeekApplication } from "./nexus-application";

const root = path.resolve(import.meta.dirname, "../../..");

const base = {
  prenom: "Camille",
  nom: "Martin",
  email: "Camille@Example.com",
  etablissement: "CFA Lumière",
  employeur: "Atelier Nord",
  alternance: true,
  rgpd: true,
  ville: "Lille",
  opco: "AKTO",
};

function montreal(flexibility: "only_these_dates" | "also_other_dates") {
  const parsed = parseGlobalWeekApplication({
    ...base,
    destinationId: "montreal",
    slotId: "montreal-2027-05-02",
    dateFlexibility: flexibility,
  });
  if (!parsed.ok) throw new Error(parsed.errors.join(", "));
  return parsed.application;
}

describe("calendrier Global Weeks 2027", () => {
  it("affiche les cinq créneaux ouverts dans l’ordre chronologique, New York sans date", () => {
    expect(globalWeekSlots2027.map((slot) => [slot.id, slot.destinationId, slot.startsOn, slot.endsOn, slot.status])).toEqual([
      ["seville-2027-03-07", "seville", "2027-03-07", "2027-03-13", "ouvert"],
      ["montreal-2027-05-02", "montreal", "2027-05-02", "2027-05-09", "ouvert"],
      ["montreal-2027-05-09", "montreal", "2027-05-09", "2027-05-16", "ouvert"],
      ["londres-2027-06-06", "londres", "2027-06-06", "2027-06-12", "ouvert"],
      ["seville-2027-10-03", "seville", "2027-10-03", "2027-10-09", "ouvert"],
    ]);
    expect(slotsForDestination("new-york")).toEqual([]);
    expect(calendarDestinations().map((card) => card.cardKey)).toEqual([
      "seville-2027-03-07",
      "montreal-2027-05-02",
      "montreal-2027-05-09",
      "londres-2027-06-06",
      "seville-2027-10-03",
      "new-york",
    ]);
  });
});

describe("candidature Global Weeks", () => {
  it("présélectionne le créneau et la flexibilité dans le lead et la ligne CRM", () => {
    const application = montreal("only_these_dates");
    const row = applicationToCrmRow(application);
    const lead = applicationToLead(application);

    expect(application.email).toBe("camille@example.com");
    expect(row).toMatchObject({
      destination_id: "montreal",
      destination_label: "Montréal",
      slot_id: "montreal-2027-05-02",
      slot_label: "Du 2 au 9 mai 2027",
      starts_on: "2027-05-02",
      ends_on: "2027-05-09",
      slot_status: "ouvert",
      date_flexibility: "only_these_dates",
      consent: true,
      source: "candidature global weeks",
    });
    expect(lead.creneau).toBe("Du 2 au 9 mai 2027");
    expect(lead.flexibiliteDates).toBe("Uniquement ces dates");
    expect(lead.message).toContain("montreal-2027-05-02");
    expect(lead.message).toContain("groupe est maintenu");
    expect(lead.destination).toBe("Montréal");
    expect(lead.objet).toBe("Demande de programme");
  });

  it("accepte un intérêt pour d’autres dates sur le même créneau", () => {
    const row = applicationToCrmRow(montreal("also_other_dates"));
    expect(row.date_flexibility).toBe("also_other_dates");
    expect(row.slot_id).toBe("montreal-2027-05-02");
  });

  it("présélectionne Séville en mars comme un créneau daté", () => {
    const parsed = parseGlobalWeekApplication({
      ...base,
      destinationId: "seville",
      slotId: "seville-2027-03-07",
      dateFlexibility: "only_these_dates",
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(applicationToCrmRow(parsed.application)).toMatchObject({
      destination_id: "seville",
      slot_id: "seville-2027-03-07",
      starts_on: "2027-03-07",
      ends_on: "2027-03-13",
      date_flexibility: "only_these_dates",
      slot_status: "ouvert",
    });
  });

  it("enregistre un intérêt sans créneau pour New York, qui n’a pas de dates", () => {
    const parsed = parseGlobalWeekApplication({
      ...base,
      destinationId: "new-york",
      dateFlexibility: "destination_interest",
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const row = applicationToCrmRow(parsed.application);
    expect(row.destination_id).toBe("new-york");
    expect(row.slot_id).toBeNull();
    expect(row.starts_on).toBeNull();
    expect(row.ends_on).toBeNull();
    expect(row.date_flexibility).toBe("destination_interest");
    expect(applicationToLead(parsed.application).message).toContain("Dates bientôt annoncées");
    expect(parseGlobalWeekApplication({ ...base, destinationId: "seville", dateFlexibility: "destination_interest" }).ok).toBe(false);
  });

  it("refuse un créneau inventé, une date sans flexibilité et un envoi sans consentement", () => {
    expect(parseGlobalWeekApplication({ ...base, destinationId: "montreal", slotId: "seville-2027-06-01", dateFlexibility: "only_these_dates" }).ok).toBe(false);
    expect(parseGlobalWeekApplication({ ...base, destinationId: "londres", slotId: "montreal-2027-05-02", dateFlexibility: "only_these_dates" }).ok).toBe(false);
    expect(parseGlobalWeekApplication({ ...base, destinationId: "seville", dateFlexibility: "only_these_dates" }).ok).toBe(false);
    expect(parseGlobalWeekApplication({ ...base, destinationId: "montreal", slotId: "montreal-2027-05-02", dateFlexibility: "only_these_dates", rgpd: false }).ok).toBe(false);
  });
});

function env(values: Record<string, string>): NodeJS.ProcessEnv {
  return values as NodeJS.ProcessEnv;
}

describe("écriture Nexus", () => {
  const row = applicationToCrmRow(montreal("only_these_dates"));

  it("bloque le projet de production tant que l’écriture n’est pas autorisée", async () => {
    const blocked = env({
      NEXUS_SUPABASE_URL: "https://zknulgrqwdnwsqmmqdvt.supabase.co",
      NEXUS_SUPABASE_SECRET: "secret",
      VERCEL_ENV: "production",
    });
    expect(nexusWriteDecision(blocked).write).toBe(false);
    const calls: string[] = [];
    const result = await writeGlobalWeekApplication(row, blocked, async (input) => {
      calls.push(String(input));
      return new Response("no");
    });
    expect(calls).toEqual([]);
    expect(result.delivery).toBe("prod_blocked");
  });

  it("n’écrit pas pendant une preview", () => {
    expect(nexusWriteDecision(env({
      VERCEL_ENV: "preview",
      NEXUS_SUPABASE_URL: "https://exemple.supabase.co",
      NEXUS_SUPABASE_SECRET: "secret",
    })).write).toBe(false);
  });

  it("appelle le RPC quand la cible n’est pas la production", async () => {
    const calls: string[] = [];
    const result = await writeGlobalWeekApplication(row, env({
      NEXUS_SUPABASE_URL: "https://exemple.supabase.co",
      NEXUS_SUPABASE_SECRET: "secret",
      VERCEL_ENV: "production",
    }), async (input, init) => {
      calls.push(String(input));
      const body = JSON.parse(String(init?.body));
      expect(body.p_application.slot_id).toBe("montreal-2027-05-02");
      expect(body.p_application.date_flexibility).toBe("only_these_dates");
      return new Response(JSON.stringify("id"), { status: 200 });
    });
    expect(calls).toEqual(["https://exemple.supabase.co/rest/v1/rpc/submit_global_week_application"]);
    expect(result.delivery).toBe("nexus");
  });
});

describe("parcours dry-run", () => {
  it("renvoie le créneau présélectionné sans canal externe", async () => {
    const previous = process.env.GLOBAL_WEEKS_DRY_RUN;
    process.env.GLOBAL_WEEKS_DRY_RUN = "1";
    try {
      const request = new NextRequest("http://localhost/api/global-weeks/candidature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...base,
          destinationId: "montreal",
          slotId: "montreal-2027-05-09",
          dateFlexibility: "also_other_dates",
          company: "",
        }),
      });
      const response = await POST(request);
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({
        success: true,
        delivery: "dry-run",
        application: {
          destinationId: "montreal",
          slotId: "montreal-2027-05-09",
          slotLabel: "Du 9 au 16 mai 2027",
          dateFlexibility: "also_other_dates",
        },
      });
      expect(JSON.stringify(body)).not.toContain("camille@example.com");
    } finally {
      if (previous === undefined) delete process.env.GLOBAL_WEEKS_DRY_RUN;
      else process.env.GLOBAL_WEEKS_DRY_RUN = previous;
    }
  });
});

describe("rédaction Global Weeks", () => {
  const files = [
    "src/data/globalWeeks.ts",
    "src/app/global-weeks/page.tsx",
    "src/app/global-weeks/GlobalWeeksExperience.tsx",
    "src/app/global-weeks/Calendar2027.tsx",
    "src/app/global-weeks/ApplicationForm.tsx",
  ];

  it("ne répète plus la formule OPCO et n’emploie pas les tournures interdites", () => {
    const text = files.map((file) => readFileSync(path.join(root, file), "utf8")).join("\n");
    expect(text).not.toMatch(/éligible aux financements OPCO/i);
    expect(text).not.toMatch(/prend en charge|prise en charge/i);
    expect(text).not.toMatch(/pas automatique/i);
    expect(text).not.toMatch(/sans garantir/i);
    expect(text).not.toContain("—");
    const mentions = text.match(/financé selon le forfait de ton OPCO/g) ?? [];
    expect(mentions.length).toBeGreaterThan(0);
    expect(mentions.length).toBeLessThanOrEqual(4);
    expect(text).toContain("info@amipanorama.com");
    expect(text).toContain("AMI Panorama");
  });
});
