import { NextRequest, NextResponse } from "next/server";
import { parseLead } from "@/lib/lead";
import { dispatchLead } from "@/lib/lead-dispatch";

/**
 * Diagnostic de configuration. Ne renvoie que des booléens, jamais une clé,
 * jamais une valeur. Sert à vérifier, depuis n'importe où, quels canaux de
 * notification sont réellement branchés sur l'environnement en cours.
 *   curl https://amipanorama.com/api/lead
 */
export async function GET() {
  return NextResponse.json({
    canaux: {
      emailInterne: Boolean(
        process.env.BREVO_API_KEY &&
          process.env.LEAD_NOTIFICATION_TO &&
          process.env.LEAD_NOTIFICATION_FROM,
      ),
      accuseReception: Boolean(process.env.BREVO_API_KEY && process.env.LEAD_NOTIFICATION_FROM),
      notion: Boolean(process.env.NOTION_TOKEN && process.env.NOTION_LEADS_DB),
      webhook: Boolean(process.env.WEBHOOK_URL),
    },
  });
}

export async function POST(request: NextRequest) {
  let raw: Record<string, unknown>;

  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide" }, { status: 400 });
  }

  // Anti-spam : honeypot. Un bot remplit ce champ caché ; un humain non.
  // On répond 200 pour ne pas signaler au bot que sa soumission a été rejetée.
  if (typeof raw.company === "string" && raw.company.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const parsed = parseLead(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: "Champs invalides", details: parsed.errors }, { status: 400 });
  }

  await dispatchLead(parsed.lead);
  return NextResponse.json({ success: true });
}
