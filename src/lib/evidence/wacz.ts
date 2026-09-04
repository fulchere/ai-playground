/**
 * Experimental WACZ export spike (Days 61–90).
 * Enabled only when EVIDENCE_WACZ=1. Not GA — not exposed in OpenAPI.
 */

export function isEvidenceWaczEnabled(): boolean {
  return process.env.EVIDENCE_WACZ === "1";
}

export type WaczSpikeResult =
  | { ok: true; note: string; bytes?: number }
  | { ok: false; blocked: string };

/**
 * Attempt to produce a minimal WACZ-shaped archive from in-memory capture bytes.
 * Current spike documents blockers rather than shipping a full WARC/WACZ pipeline.
 */
export async function tryBuildMinimalWacz(input: {
  url: string;
  html?: Buffer | string;
  screenshotPng?: Buffer;
}): Promise<WaczSpikeResult> {
  if (!isEvidenceWaczEnabled()) {
    return {
      ok: false,
      blocked: "EVIDENCE_WACZ is not enabled",
    };
  }

  if (!input.html && !input.screenshotPng) {
    return {
      ok: false,
      blocked: "No HTML or screenshot bytes provided for WACZ spike",
    };
  }

  // Full WACZ requires WARC records + datapackage + indexes (webrecorder format).
  // Shipping that correctly needs dedicated packaging time and Browserless WARC export.
  // See docs/ops/evidence-wacz-decision.md.
  return {
    ok: false,
    blocked:
      "WACZ spike: WARC/WACZ packaging not implemented; prefer defer to Q4+ (see decision memo)",
  };
}
