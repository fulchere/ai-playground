import { URL } from "url";

const BLOCKED_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "metadata.google.internal",
  "169.254.169.254",
]);

export function assertSafeUrl(raw: string): URL {
  const parsed = new URL(raw);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http/https URLs allowed");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    BLOCKED_HOSTS.has(host) ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.match(/^172\.(1[6-9]|2\d|3[01])\./)
  ) {
    throw new Error("Private or internal URLs are not allowed");
  }
  return parsed;
}
