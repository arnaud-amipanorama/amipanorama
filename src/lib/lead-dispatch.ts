import {
  leadToConfirmationHtml,
  leadToEmailHtml,
  leadToNotionProperties,
  type Lead,
} from "@/lib/lead";
import { recordLeadLocally } from "@/lib/lead-store";
import { sendTransactionalEmail } from "@/lib/transactional-email";

/**
 * Canaux déjà branchés du formulaire de contact : e-mail, accusé, Notion, webhook.
 * Aucune écriture Supabase ici. Le journal local ne s’active que si LEAD_LOCAL_STORE est défini.
 */
export async function dispatchLead(lead: Lead): Promise<void> {
  recordLeadLocally(lead);
  console.log("[AMI Lead]", JSON.stringify(lead));

  const results = await Promise.allSettled([
    sendEmail(lead),
    sendConfirmation(lead),
    pushToNotion(lead),
    pushToWebhook(lead),
  ]);

  const [interne, , notion, webhook] = results;
  const persiste = [interne, notion, webhook].some(
    (result) => result.status === "fulfilled" && result.value === "sent",
  );
  if (!persiste) {
    console.error("[AMI Lead] AUCUN_CANAL_OK, lead uniquement en logs :", JSON.stringify(lead));
  }
}

type ChannelResult = "sent" | "skipped";

async function emailSend(payload: Record<string, unknown>, label: string): Promise<ChannelResult> {
  const from = typeof payload.from === "string" ? payload.from : "";
  const to = Array.isArray(payload.to) && typeof payload.to[0] === "string" ? payload.to[0] : "";
  const subject = typeof payload.subject === "string" ? payload.subject : "";
  const html = typeof payload.html === "string" ? payload.html : "";
  if (!process.env.BREVO_API_KEY || !from || !to || !subject || !html) return "skipped";
  try {
    await sendTransactionalEmail({
      from,
      to,
      subject,
      html,
      replyTo: typeof payload.reply_to === "string" ? payload.reply_to : undefined,
    });
  } catch (error) {
    console.error(`[AMI Lead] Brevo ${label} error:`, error);
    return "skipped";
  }
  return "sent";
}

async function sendEmail(lead: Lead): Promise<ChannelResult> {
  const to = process.env.LEAD_NOTIFICATION_TO;
  const from = process.env.LEAD_NOTIFICATION_FROM;
  if (!to || !from) return "skipped";

  const candidature = lead.source === "candidature global weeks";
  const subject = candidature
    ? `Candidature Global Weeks, ${lead.prenom} ${lead.nom}${lead.destination ? ` (${lead.destination})` : ""}`
    : `Nouveau lead, ${lead.prenom} ${lead.nom}${lead.etablissement ? ` (${lead.etablissement})` : ""}`;

  return emailSend(
    {
      from,
      to: [to],
      reply_to: lead.email,
      subject,
      html: leadToEmailHtml(lead),
    },
    "notification",
  );
}

async function sendConfirmation(lead: Lead): Promise<ChannelResult> {
  const from = process.env.LEAD_CONFIRMATION_FROM || process.env.LEAD_NOTIFICATION_FROM;
  if (!from) return "skipped";

  const replyTo = process.env.LEAD_NOTIFICATION_TO || undefined;
  const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || "https://calendar.app.google/sLYXj9s7nDiMwzYu8";

  return emailSend(
    {
      from,
      to: [lead.email],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: "Votre demande a bien été reçue, AMI Panorama",
      html: leadToConfirmationHtml(lead, bookingUrl),
    },
    "confirmation",
  );
}

async function pushToNotion(lead: Lead): Promise<ChannelResult> {
  const token = process.env.NOTION_TOKEN;
  const dbId = process.env.NOTION_LEADS_DB;
  if (!token || !dbId) return "skipped";

  const res = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Notion-Version": "2022-06-28",
    },
    body: JSON.stringify({
      parent: { database_id: dbId },
      properties: leadToNotionProperties(lead),
    }),
  });
  if (!res.ok) {
    console.error("[AMI Lead] Notion error:", res.status, await res.text().catch(() => ""));
    return "skipped";
  }
  return "sent";
}

async function pushToWebhook(lead: Lead): Promise<ChannelResult> {
  const url = process.env.WEBHOOK_URL;
  if (!url) return "skipped";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...lead, _source: lead.source, _version: "2.0" }),
  });
  if (!res.ok) {
    console.error("[AMI Lead] Webhook error:", res.status);
    return "skipped";
  }
  return "sent";
}
