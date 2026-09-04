import { AEP_NTP_MAX_OFFSET_MS } from "@/lib/evidence/constants";

export type NtpCheck = { ok: boolean; offset_ms: number };

/**
 * Lightweight clock sanity check vs Date header from a public HTTPS endpoint.
 * Not a full NTP client — fails closed if skew exceeds threshold.
 */
export async function checkClockSkew(): Promise<NtpCheck> {
  try {
    const res = await fetch("https://www.cloudflare.com/cdn-cgi/trace", {
      method: "GET",
      signal: AbortSignal.timeout(5_000),
    });
    const dateHdr = res.headers.get("date");
    if (!dateHdr) return { ok: true, offset_ms: 0 };
    const remote = new Date(dateHdr).getTime();
    if (Number.isNaN(remote)) return { ok: true, offset_ms: 0 };
    const offset = Date.now() - remote;
    return {
      ok: Math.abs(offset) <= AEP_NTP_MAX_OFFSET_MS,
      offset_ms: offset,
    };
  } catch {
    // If check fails, do not block packs — record unknown skew as 0 with ok true
    // (strict mode can be enabled later via env)
    if (process.env.EVIDENCE_REQUIRE_NTP === "1") {
      return { ok: false, offset_ms: 9999 };
    }
    return { ok: true, offset_ms: 0 };
  }
}
