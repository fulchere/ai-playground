/**
 * Minimal RFC 3161 Time-Stamp Protocol client.
 * Primary: DigiCert public TSA (code-signing endpoint — rate-limited, no evidence SLA).
 * Failover via EVIDENCE_TSA_FAILOVER_URL.
 */

import { createHash } from "node:crypto";

const DIGICERT_TSA = "http://timestamp.digicert.com";
const SHA256_OID = Buffer.from([0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01]);

export type TsaResult = {
  tsa: string;
  tsaUrl: string;
  token: Buffer;
  genTime: string | null;
};

function derLength(len: number): Buffer {
  if (len < 0x80) return Buffer.from([len]);
  if (len < 0x100) return Buffer.from([0x81, len]);
  if (len < 0x10000) return Buffer.from([0x82, (len >> 8) & 0xff, len & 0xff]);
  throw new Error("DER length too large");
}

function derSequence(...parts: Buffer[]): Buffer {
  const body = Buffer.concat(parts);
  return Buffer.concat([Buffer.from([0x30]), derLength(body.length), body]);
}

function derInteger(value: number): Buffer {
  if (value < 0 || value > 0x7fffffff) throw new Error("integer out of range");
  const bytes: number[] = [];
  let v = value;
  do {
    bytes.unshift(v & 0xff);
    v >>>= 8;
  } while (v > 0);
  if (bytes[0]! & 0x80) bytes.unshift(0x00);
  return Buffer.concat([
    Buffer.from([0x02]),
    derLength(bytes.length),
    Buffer.from(bytes),
  ]);
}

function derOctetString(data: Buffer): Buffer {
  return Buffer.concat([Buffer.from([0x04]), derLength(data.length), data]);
}

function derOid(oidBytes: Buffer): Buffer {
  return Buffer.concat([Buffer.from([0x06]), derLength(oidBytes.length), oidBytes]);
}

function derBoolean(value: boolean): Buffer {
  return Buffer.from([0x01, 0x01, value ? 0xff : 0x00]);
}

/** Build TimeStampReq DER for SHA-256 message imprint. */
export function buildTimeStampReq(hashedMessage: Buffer, certReq = true): Buffer {
  if (hashedMessage.length !== 32) {
    throw new Error("SHA-256 imprint must be 32 bytes");
  }
  const algId = derSequence(derOid(SHA256_OID));
  const messageImprint = derSequence(algId, derOctetString(hashedMessage));
  const version = derInteger(1);
  const parts = [version, messageImprint];
  if (certReq) parts.push(derBoolean(true));
  return derSequence(...parts);
}

/** Best-effort genTime extraction (UTCTime / GeneralizedTime ASCII inside TSR). */
export function extractGenTime(tsr: Buffer): string | null {
  // Look for GeneralizedTime (0x18) or UTCTime (0x17) near end of token
  for (let i = 0; i < tsr.length - 2; i++) {
    const tag = tsr[i];
    if (tag !== 0x17 && tag !== 0x18) continue;
    const len = tsr[i + 1];
    if (len === undefined || len < 10 || len > 20) continue;
    if (i + 2 + len > tsr.length) continue;
    const raw = tsr.subarray(i + 2, i + 2 + len).toString("ascii");
    if (!/^\d{10,}/.test(raw)) continue;
    try {
      // UTCTime YYMMDDHHMMSSZ or GeneralizedTime YYYYMMDDHHMMSSZ
      let iso: string;
      if (tag === 0x17 && raw.length >= 13) {
        const yy = Number(raw.slice(0, 2));
        const year = yy >= 70 ? 1900 + yy : 2000 + yy;
        iso = `${year}-${raw.slice(2, 4)}-${raw.slice(4, 6)}T${raw.slice(6, 8)}:${raw.slice(8, 10)}:${raw.slice(10, 12)}Z`;
      } else if (tag === 0x18 && raw.length >= 15) {
        iso = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T${raw.slice(8, 10)}:${raw.slice(10, 12)}:${raw.slice(12, 14)}Z`;
      } else {
        continue;
      }
      const d = new Date(iso);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
    } catch {
      /* continue */
    }
  }
  return null;
}

async function postTsa(url: string, req: Buffer): Promise<Buffer> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/timestamp-query",
      Accept: "application/timestamp-reply",
    },
    body: new Uint8Array(req),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new Error(`TSA HTTP ${res.status} from ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 32) {
    throw new Error(`TSA response too short from ${url}`);
  }
  // PKIStatusInfo success is status=0; crude check: response should be SEQUENCE
  if (buf[0] !== 0x30) {
    throw new Error(`TSA response not DER SEQUENCE from ${url}`);
  }
  return buf;
}

function tsaLabel(url: string): string {
  if (url.includes("digicert")) return "digicert";
  try {
    return new URL(url).hostname.replace(/\./g, "_");
  } catch {
    return "tsa";
  }
}

/**
 * Timestamp a SHA-256 digest (32 bytes). Fail closed — throws if all TSAs fail.
 * Set EVIDENCE_TSA_MOCK=1 only in tests to return a synthetic token.
 */
export async function timestampSha256(hashedMessage: Buffer): Promise<TsaResult> {
  if (process.env.EVIDENCE_TSA_MOCK === "1") {
    const fake = Buffer.concat([
      Buffer.from("MOCK-RFC3161-TSR:"),
      hashedMessage,
      Buffer.from(`:${new Date().toISOString()}`),
    ]);
    return {
      tsa: "mock",
      tsaUrl: "mock://tsa",
      token: fake,
      genTime: new Date().toISOString(),
    };
  }

  const primary =
    process.env.EVIDENCE_TSA_URL?.trim() || DIGICERT_TSA;
  const failover = process.env.EVIDENCE_TSA_FAILOVER_URL?.trim();
  const urls = failover && failover !== primary ? [primary, failover] : [primary];

  const req = buildTimeStampReq(hashedMessage, true);
  let lastErr: Error | null = null;

  for (const url of urls) {
    try {
      const token = await postTsa(url, req);
      return {
        tsa: tsaLabel(url),
        tsaUrl: url,
        token,
        genTime: extractGenTime(token),
      };
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e));
    }
  }

  throw lastErr ?? new Error("All TSAs failed");
}

/** openssl-friendly digest check helper for VERIFY.md */
export function sha256OfFileHint(): string {
  return "sha256sum <file>   # or: openssl dgst -sha256 <file>";
}

export function verifyHintOpenssl(): string {
  return [
    "# After extracting the ZIP:",
    "# 1. Confirm pack_root_sha256 in manifest.json matches recomputed JCS hash of the unsigned manifest body.",
    "# 2. Verify RFC 3161 token (requires TSA CA certs in trust store):",
    "openssl ts -verify -in manifest.tsr -data pack_root.bin -CAfile digicert-tsa-ca.pem",
    "# Or use ForgeKit public verify: https://useforgekit.dev/verify/{pack_id}",
  ].join("\n");
}

export function imprintFromHex(hex: string): Buffer {
  const buf = Buffer.from(hex, "hex");
  if (buf.length !== 32) throw new Error("expected 32-byte SHA-256 hex");
  return buf;
}

export function digestFile(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}
