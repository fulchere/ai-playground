import { emailFrom, getResendClient, isEmailConfigured } from "@/lib/email/client";
import type { GscInspectionSummary } from "@/lib/pseo/gsc-persistence";

const MIN_INSPECTED_FOR_CRAWLED_ALERT = 20;

const OPS_EMAIL =
  process.env.PSEO_OPS_EMAIL?.trim() ?? "forgekitagentic@agentmail.to";

export type GscAlertPayload = {
  subject: string;
  lines: string[];
};

export async function sendGscOpsAlert(payload: GscAlertPayload): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.warn("[gsc-alerts] skipped:", payload.subject, payload.lines.join(" | "));
    return false;
  }

  const resend = getResendClient()!;
  const html = `<pre style="font-family:monospace;font-size:13px">${payload.lines.join("\n")}</pre>`;

  const result = await resend.emails.send({
    from: emailFrom(),
    to: OPS_EMAIL,
    subject: `[ForgeKit pSEO] ${payload.subject}`,
    html,
  });

  if (result.error) {
    console.error("[gsc-alerts] send failed:", result.error.message);
    return false;
  }

  return true;
}

export function crawledNotIndexedAlert(
  summary: Pick<
    GscInspectionSummary,
    | "inspectedCount"
    | "crawledNotIndexedCount"
    | "crawledNotIndexedRate"
    | "coverageStates"
    | "byTemplate"
  >,
  threshold = 0.05,
): GscAlertPayload | null {
  if (summary.inspectedCount < MIN_INSPECTED_FOR_CRAWLED_ALERT) return null;
  if (summary.crawledNotIndexedRate === null) return null;
  if (summary.crawledNotIndexedRate <= threshold) return null;

  const templateLines = summary.byTemplate
    .slice(0, 5)
    .map((t) => `  ${t.template}: ${t.pass}/${t.total} PASS`)
    .join("\n");

  return {
    subject: "Crawled-not-indexed rate above threshold",
    lines: [
      `Crawled-not-indexed: ${summary.crawledNotIndexedCount}/${summary.inspectedCount} (${(summary.crawledNotIndexedRate * 100).toFixed(1)}%)`,
      `Threshold: ${(threshold * 100).toFixed(0)}% of inspected URLs`,
      "Coverage states:",
      ...summary.coverageStates
        .slice(0, 5)
        .map((c) => `  ${c.state}: ${c.count}`),
      "Templates (PASS/total):",
      templateLines || "  (none)",
      "Runbook:",
      "  1. npm run pseo:url-triage",
      "  2. npm run pseo:enrich — enrich flagged leaders",
      "  3. Check canonical/noindex regressions in /dashboard/pseo",
    ],
  };
}

export function indexRateDivergenceAlert(
  impressionRate: number | null,
  trueRate: number | null,
  threshold = 0.2,
): GscAlertPayload | null {
  if (impressionRate === null || trueRate === null) return null;
  const delta = Math.abs(impressionRate - trueRate);
  if (delta <= threshold) return null;
  return {
    subject: "Index rate divergence",
    lines: [
      `Impression index rate: ${(impressionRate * 100).toFixed(1)}%`,
      `True index rate (PASS/inspected): ${(trueRate * 100).toFixed(1)}%`,
      `Divergence: ${(delta * 100).toFixed(1)}pp (threshold ${(threshold * 100).toFixed(0)}pp)`,
      "Review /dashboard/pseo and canonical/noindex regressions.",
    ],
  };
}
