import { NextRequest, NextResponse } from "next/server";
import { applicationPublicView, applicationToCrmRow, applicationToLead, parseGlobalWeekApplication } from "@/lib/global-weeks/application";
import { isApplicationDryRun, writeGlobalWeekApplication } from "@/lib/global-weeks/nexus-application";
import { dispatchLead } from "@/lib/lead-dispatch";
import { recordLeadLocally } from "@/lib/lead-store";

/**
 * Candidature Global Weeks.
 * Réutilise les canaux du formulaire de contact (e-mail, Notion, webhook).
 * L’écriture Nexus n’a lieu que si NEXUS_SUPABASE_URL pointe ailleurs que le
 * projet de production, ou si NEXUS_GLOBAL_WEEKS_WRITE=allow est posé explicitement.
 * Les previews Vercel et GLOBAL_WEEKS_DRY_RUN=1 n’écrivent nulle part.
 */
export async function POST(request: NextRequest) {
  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide" }, { status: 400 });
  }

  if (typeof raw.company === "string" && raw.company.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const parsed = parseGlobalWeekApplication(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: "Champs invalides", details: parsed.errors }, { status: 400 });
  }

  const lead = applicationToLead(parsed.application);
  const row = applicationToCrmRow(parsed.application);

  if (isApplicationDryRun(process.env)) {
    recordLeadLocally(lead);
    console.log("[AMI Candidature][dry-run]", JSON.stringify(row));
    return NextResponse.json({
      success: true,
      delivery: "dry-run",
      application: applicationPublicView(row),
    });
  }

  await dispatchLead(lead);
  const nexus = await writeGlobalWeekApplication(row, process.env);
  return NextResponse.json({ success: true, delivery: nexus.delivery });
}
