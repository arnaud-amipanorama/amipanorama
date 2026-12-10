import type { GlobalWeekCrmRow } from "./application";

/** Projet Supabase de production (nexus-os-staging). Jamais d’écriture depuis cet agent, ni depuis une preview. */
export const NEXUS_PROD_PROJECT_REF = "zknulgrqwdnwsqmmqdvt";

export type NexusWriteDecision =
  | { write: false; reason: "dry_run" | "not_configured" | "prod_blocked" }
  | { write: true; url: string; secret: string };

export function isApplicationDryRun(env: NodeJS.ProcessEnv): boolean {
  return env.GLOBAL_WEEKS_DRY_RUN === "1" || env.VERCEL_ENV === "preview";
}

export function nexusWriteDecision(env: NodeJS.ProcessEnv): NexusWriteDecision {
  if (isApplicationDryRun(env)) return { write: false, reason: "dry_run" };
  const url = env.NEXUS_SUPABASE_URL?.trim() ?? "";
  const secret = env.NEXUS_SUPABASE_SECRET?.trim() ?? "";
  if (!url || !secret) return { write: false, reason: "not_configured" };
  let host = "";
  try {
    host = new URL(url).host;
  } catch {
    return { write: false, reason: "not_configured" };
  }
  if (host.includes(NEXUS_PROD_PROJECT_REF) && env.NEXUS_GLOBAL_WEEKS_WRITE !== "allow") {
    return { write: false, reason: "prod_blocked" };
  }
  return { write: true, url: url.replace(/\/$/, ""), secret };
}

export type NexusWriteResult = { delivery: "nexus" | "lead_only" | "prod_blocked" | "dry_run" };

export async function writeGlobalWeekApplication(
  row: GlobalWeekCrmRow,
  env: NodeJS.ProcessEnv,
  fetchImpl: typeof fetch = fetch,
): Promise<NexusWriteResult> {
  const decision = nexusWriteDecision(env);
  if (!decision.write) {
    if (decision.reason === "prod_blocked") {
      console.error("[AMI Candidature] écriture Nexus bloquée sur le projet de production");
    }
    return { delivery: decision.reason === "prod_blocked" ? "prod_blocked" : decision.reason === "dry_run" ? "dry_run" : "lead_only" };
  }

  const response = await fetchImpl(`${decision.url}/rest/v1/rpc/submit_global_week_application`, {
    method: "POST",
    headers: {
      apikey: decision.secret,
      Authorization: `Bearer ${decision.secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_application: row }),
  });
  if (!response.ok) {
    console.error("[AMI Candidature] Nexus error", response.status);
    return { delivery: "lead_only" };
  }
  return { delivery: "nexus" };
}
