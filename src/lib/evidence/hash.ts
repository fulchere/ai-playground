import { createHash } from "node:crypto";

export function sha256Hex(data: Buffer | string | Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

export function sha256Buffer(data: Buffer | string | Uint8Array): Buffer {
  return createHash("sha256").update(data).digest();
}

/**
 * RFC 8785 JSON Canonicalization Schema (JCS) — deterministic UTF-8 JSON.
 * Objects: lexicographic key order. Arrays: element order preserved.
 */
export function canonicalize(value: unknown): string {
  return canonicalizeValue(value);
}

function canonicalizeValue(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error("JCS does not allow non-finite numbers");
    }
    // ECMAScript Number.toString rules align with JCS for finite numbers
    return JSON.stringify(value);
  }
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalizeValue(v)).join(",")}]`;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const parts: string[] = [];
    for (const key of keys) {
      const v = obj[key];
      if (v === undefined) continue;
      parts.push(`${JSON.stringify(key)}:${canonicalizeValue(v)}`);
    }
    return `{${parts.join(",")}}`;
  }
  throw new Error(`Unsupported JCS type: ${typeof value}`);
}
