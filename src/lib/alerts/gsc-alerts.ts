import { emailFrom, getResendClient, isEmailConfigured } from "@/lib/email/client";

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
