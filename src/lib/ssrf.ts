import dns from "node:dns/promises";
import { URL } from "node:url";
import ipaddr from "ipaddr.js";
import { Agent, fetch as undiciFetch, type RequestInit as UndiciRequestInit } from "undici";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata.google",
]);

const METADATA_IPV4 = new Set([
  "169.254.169.254",
  "168.63.129.16",
  "100.100.100.200",
]);

const MAX_REDIRECTS = 3;
const DEFAULT_TIMEOUT_MS = 8_000;

function isBlockedIp(address: string): boolean {
  try {
    const parsed = ipaddr.parse(address);
    const range = parsed.range();
    if (
      range === "private" ||
      range === "loopback" ||
      range === "linkLocal" ||
      range === "uniqueLocal" ||
      range === "reserved" ||
      range === "unspecified" ||
      range === "broadcast" ||
      range === "carrierGradeNat"
    ) {
      return true;
    }
    if (parsed.kind() === "ipv4" && METADATA_IPV4.has(parsed.toString())) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function validateHostname(hostname: string): void {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (BLOCKED_HOSTNAMES.has(host)) {
    throw new Error("Private or internal URLs are not allowed");
  }
  if (ipaddr.isValid(host) && isBlockedIp(host)) {
    throw new Error("Private or internal URLs are not allowed");
  }
}

async function resolveSafeAddresses(hostname: string): Promise<string[]> {
  validateHostname(hostname);
  if (ipaddr.isValid(hostname)) {
    if (isBlockedIp(hostname)) {
      throw new Error("Private or internal URLs are not allowed");
    }
    return [hostname];
  }

  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  if (!records.length) {
    throw new Error("DNS resolution failed");
  }

  const safe = records
    .map((r) => r.address)
    .filter((address) => !isBlockedIp(address));

  if (!safe.length) {
    throw new Error("Private or internal URLs are not allowed");
  }

  return safe;
}

/** Synchronous URL shape check (no DNS). Prefer resolveSafeUrl before fetching. */
export function assertSafeUrl(raw: string): URL {
  const parsed = new URL(raw);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http/https URLs allowed");
  }
  validateHostname(parsed.hostname);
  return parsed;
}

/** DNS-resolve and validate every returned IP before use. */
export async function resolveSafeUrl(raw: string): Promise<URL> {
  const parsed = assertSafeUrl(raw);
  await resolveSafeAddresses(parsed.hostname);
  return parsed;
}

export type SafeFetchOptions = {
  method?: string;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  maxRedirects?: number;
  timeoutMs?: number;
};

function pinDispatcher(hostname: string, pinAddress: string): Agent {
  const family = ipaddr.parse(pinAddress).kind() === "ipv6" ? 6 : 4;
  return new Agent({
    connect: {
      // Undici may call lookup with either the one-address or all-addresses callback shape.
      lookup: (_host, opts, callback) => {
        const all = Boolean(
          opts && typeof opts === "object" && "all" in opts && (opts as { all?: boolean }).all,
        );
        if (all) {
          (
            callback as unknown as (
              err: Error | null,
              addresses: Array<{ address: string; family: number }>,
            ) => void
          )(null, [{ address: pinAddress, family }]);
          return;
        }
        callback(null, pinAddress, family);
      },
    },
  });
}

/**
 * Fetch with DNS validation, connection pinning, and redirect revalidation.
 * Replaces raw fetch() for user-supplied URLs.
 */
export async function safeFetch(
  raw: string,
  options: SafeFetchOptions = {},
): Promise<Response> {
  const maxRedirects = options.maxRedirects ?? MAX_REDIRECTS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let current = raw;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const parsed = await resolveSafeUrl(current);
    const addresses = await resolveSafeAddresses(parsed.hostname);
    const pinAddress = addresses[0]!;
    const dispatcher = pinDispatcher(parsed.hostname, pinAddress);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const signal = options.signal
      ? AbortSignal.any([options.signal, controller.signal])
      : controller.signal;

    try {
      const init: UndiciRequestInit = {
        method: options.method ?? "GET",
        headers: options.headers,
        signal,
        redirect: "manual",
        dispatcher,
      };

      const res = await undiciFetch(parsed.href, init);

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location || hop >= maxRedirects) {
          return res as unknown as Response;
        }
        current = new URL(location, parsed.href).href;
        continue;
      }

      return res as unknown as Response;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error("Too many redirects");
}

/** Rate-limit outbound scans per client IP (x402 + API paths). */
export async function checkScanRateLimit(
  request: Request,
): Promise<{ allowed: boolean; count: number }> {
  const { checkIpRateLimit, getClientIp } = await import("@/lib/rate-limit/redis");
  const ip = getClientIp(request);
  return checkIpRateLimit("ship-scan", ip, 60, 3600);
}
