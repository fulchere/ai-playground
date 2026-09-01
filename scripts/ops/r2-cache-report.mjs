#!/usr/bin/env node
/**
 * Weekly R2 / CDN cache health report via Cloudflare GraphQL.
 * Usage: npm run ops:r2-cache-report
 *
 * Requires CLOUDFLARE_API_TOKEN + CLOUDFLARE_ZONE_ID.
 * Falls back to a stub report when credentials are missing (CI-safe).
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

loadEnvLocal();

const CDN_HOST = process.env.R2_PUBLIC_BASE_URL?.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? "cdn.useforgekit.dev";

async function fetchCloudflareZoneSummary(zoneId, token) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const until = new Date().toISOString();

  const query = `
    query ZoneHttpSummary($zoneTag: string, $since: Time, $until: Time) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequests1dGroups(
            limit: 7
            filter: { date_geq: $since, date_leq: $until }
            orderBy: [date_ASC]
          ) {
            dimensions { date }
            sum {
              requests
              cachedRequests
              bytes
              cachedBytes
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables: { zoneTag: zoneId, since, until },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Cloudflare GraphQL ${res.status}: ${text.slice(0, 200)}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }

  const groups =
    json.data?.viewer?.zones?.[0]?.httpRequests1dGroups ?? [];

  let totalRequests = 0;
  let cachedRequests = 0;
  for (const g of groups) {
    totalRequests += g.sum?.requests ?? 0;
    cachedRequests += g.sum?.cachedRequests ?? 0;
  }

  const hitRatio =
    totalRequests > 0 ? cachedRequests / totalRequests : null;

  return {
    periodDays: 7,
    totalRequests,
    cachedRequests,
    cacheHitRatio: hitRatio,
    daily: groups.map((g) => ({
      date: g.dimensions?.date,
      requests: g.sum?.requests ?? 0,
      cachedRequests: g.sum?.cachedRequests ?? 0,
    })),
  };
}

async function probeCdnSample() {
  const sampleUrl = `https://${CDN_HOST}/`;
  try {
    const res = await fetch(sampleUrl, { method: "HEAD", redirect: "follow" });
    return {
      url: sampleUrl,
      status: res.status,
      cfCacheStatus: res.headers.get("cf-cache-status"),
      cfRay: res.headers.get("cf-ray"),
    };
  } catch (err) {
    return {
      url: sampleUrl,
      error: err instanceof Error ? err.message : "probe failed",
    };
  }
}

async function main() {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const generatedAt = new Date().toISOString();

  const report = {
    ok: true,
    generatedAt,
    cdnHost: CDN_HOST,
    configured: Boolean(zoneId && token),
    cloudflare: null,
    cdnProbe: await probeCdnSample(),
    notes: [],
  };

  if (!zoneId || !token) {
    report.ok = true;
    report.notes.push(
      "CLOUDFLARE_ZONE_ID or CLOUDFLARE_API_TOKEN unset — stub report only",
    );
    console.log(JSON.stringify(report, null, 2));
    process.exit(0);
  }

  try {
    report.cloudflare = await fetchCloudflareZoneSummary(zoneId, token);
    if (
      report.cloudflare.cacheHitRatio !== null &&
      report.cloudflare.cacheHitRatio < 0.9
    ) {
      report.notes.push(
        `Cache hit ratio ${(report.cloudflare.cacheHitRatio * 100).toFixed(1)}% < 90% — review cache rules`,
      );
    }
  } catch (err) {
    report.ok = false;
    report.notes.push(err instanceof Error ? err.message : "Cloudflare query failed");
  }

  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

main();
