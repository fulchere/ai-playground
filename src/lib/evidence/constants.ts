/** Attested Evidence Packs — shared constants (honest copy only). */

export const AEP_SCHEMA_VERSION = "1.0";
export const AEP_TOOL_NAME = "forgekit-aep";
export const AEP_DISCLAIMER =
  "Tamper-evident capture package. Not a legal opinion, affidavit, or guarantee of admissibility. Hashes and timestamps prove integrity of stored bytes, not the truth of website content or publisher identity.";

/** Phrases banned from AEP UI, docs snippets, and certificate copy. */
export const AEP_BANNED_PHRASES = [
  "court-admissible",
  "court admissible",
  "court-ready",
  "court ready",
  "legally conclusive",
  "fre 902 compliant",
  "self-authenticating",
] as const;

export const AEP_RETENTION_DAYS = [7, 30, 90, 365, 2555] as const;
export type AepRetentionDays = (typeof AEP_RETENTION_DAYS)[number];

export const AEP_DEFAULT_RETENTION: AepRetentionDays = 30;
export const AEP_CREDIT_WEIGHT = 10;

/** Serverless clocks often drift >500ms vs public NTP; keep a real bound without false fails. */
export const AEP_NTP_MAX_OFFSET_MS = 2000;

export function assertAepCopySafe(text: string): void {
  const lower = text.toLowerCase();
  for (const phrase of AEP_BANNED_PHRASES) {
    if (lower.includes(phrase)) {
      throw new Error(`AEP copy contains banned phrase: ${phrase}`);
    }
  }
  // "affidavit" allowed only inside the disclaimer denial
  if (lower.includes("affidavit") && !lower.includes("not a legal opinion, affidavit")) {
    if (!/not .*affidavit|no affidavits|without.*affidavit/i.test(text)) {
      throw new Error("AEP copy must not imply affidavits");
    }
  }
}
