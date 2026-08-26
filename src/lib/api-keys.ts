import { createHash, randomBytes } from "crypto";

const SECRET_PREFIX = "fk_live_";
const PUBLISHABLE_PREFIX = "pk_live_";

export function generateApiKey(): {
  key: string;
  prefix: string;
  hash: string;
  keyType: "secret" | "publishable";
} {
  const secret = randomBytes(24).toString("base64url");
  const key = `${SECRET_PREFIX}${secret}`;
  const prefix = key.slice(0, 12);
  const hash = hashApiKey(key);
  return { key, prefix, hash, keyType: "secret" };
}

export function generatePublishableKey(allowedOrigins: string[] = []): {
  key: string;
  prefix: string;
  hash: string;
  keyType: "publishable";
  allowedOrigins: string[];
} {
  const secret = randomBytes(24).toString("base64url");
  const key = `${PUBLISHABLE_PREFIX}${secret}`;
  const prefix = key.slice(0, 12);
  return {
    key,
    prefix,
    hash: hashApiKey(key),
    keyType: "publishable",
    allowedOrigins,
  };
}

export function hashApiKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

export function isValidKeyFormat(key: string): boolean {
  return (
    (key.startsWith(SECRET_PREFIX) || key.startsWith(PUBLISHABLE_PREFIX)) &&
    key.length >= 32
  );
}

export function isPublishableKey(key: string): boolean {
  return key.startsWith(PUBLISHABLE_PREFIX);
}
