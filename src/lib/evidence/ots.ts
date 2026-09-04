/**
 * OpenTimestamps secondary seal — best-effort.
 * Full calendar submission requires the OTS protocol; MVP records a pending
 * stamp envelope and optionally posts to a public calendar if configured.
 */

import { sha256Buffer } from "@/lib/evidence/hash";

export type OtsResult = {
  status: "pending" | "complete" | "skipped";
  file: string;
  token: Buffer | null;
  detail?: string;
};

/**
 * Create an OTS placeholder / best-effort stamp for pack_root.
 * Production can swap in a real opentimestamps client later.
 */
export async function stampOpenTimestamps(
  packRootSha256Hex: string,
): Promise<OtsResult> {
  if (process.env.EVIDENCE_OTS_DISABLE === "1") {
    return {
      status: "skipped",
      file: "manifest.ots",
      token: null,
      detail: "OTS disabled via EVIDENCE_OTS_DISABLE",
    };
  }

  // Envelope: versioned pending stamp with digest (not a valid OTS proof yet).
  // Calendar upgrade is Phase 2; secondary seal must never block attestation.
  const digest = sha256Buffer(Buffer.from(packRootSha256Hex, "utf8"));
  const envelope = Buffer.from(
    JSON.stringify({
      format: "forgekit-ots-pending-v1",
      hashAlgorithm: "sha256",
      digest: digest.toString("hex"),
      pack_root_sha256: packRootSha256Hex,
      created_at: new Date().toISOString(),
      note: "Pending OpenTimestamps calendar upgrade. Primary seal is RFC 3161 (manifest.tsr).",
    }),
    "utf8",
  );

  const calendar = process.env.EVIDENCE_OTS_CALENDAR_URL?.trim();
  if (calendar) {
    try {
      const res = await fetch(calendar, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: new Uint8Array(digest),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) {
        const token = Buffer.from(await res.arrayBuffer());
        return {
          status: "complete",
          file: "manifest.ots",
          token,
          detail: `calendar ${calendar}`,
        };
      }
    } catch {
      /* fall through to pending */
    }
  }

  return {
    status: "pending",
    file: "manifest.ots",
    token: envelope,
    detail: "pending calendar attestation",
  };
}
