const CDN_HOST =
  process.env.R2_PUBLIC_BASE_URL?.replace(/^https?:\/\//, "").replace(/\/$/, "") ??
  "cdn.useforgekit.dev";

export type R2CacheReport = {
  ok: boolean;
  generatedAt: string;
  cdnHost: string;
  configured: boolean;
  cloudflare: {
    periodDays: number;
    totalRequests: number;
    cachedRequests: number;
    cacheHitRatio: number | null;
    daily: Array<{
      date?: string;
      requests: number;
      cachedRequests: number;
    }>;
  } | null;
  cdnProbe: {
    url: string;
    status?: number;
    cfCacheStatus?: string | null;
    cfRay?: string | null;
    error?: string;
  };
  notes: string[];
};

async function fetchCloudflareZoneSummary(
  zoneId: string,
  token: string,
): Promise<NonNullable<R2CacheReport["cloudflare"]>> {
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

  const json = (await res.json()) as {
    errors?: Array<{ message: string }>;
    data?: {
      viewer?: {
        zones?: Array<{
          httpRequests1dGroups?: Array<{
            dimensions?: { date?: string };
            sum?: { requests?: number; cachedRequests?: number };
          }>;
        }>;
      };
    };
  };

  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }

  const groups = json.data?.viewer?.zones?.[0]?.httpRequests1dGroups ?? [];
  let totalRequests = 0;
  let cachedRequests = 0;
  for (const g of groups) {
    totalRequests += g.sum?.requests ?? 0;
    cachedRequests += g.sum?.cachedRequests ?? 0;
  }

  return {
    periodDays: 7,
    totalRequests,
    cachedRequests,
    cacheHitRatio: totalRequests > 0 ? cachedRequests / totalRequests : null,
    daily: groups.map((g) => ({
      date: g.dimensions?.date,
      requests: g.sum?.requests ?? 0,
      cachedRequests: g.sum?.cachedRequests ?? 0,
    })),
  };
}

async function probeCdnSample(): Promise<R2CacheReport["cdnProbe"]> {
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

export async function runR2CacheReport(): Promise<R2CacheReport> {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const generatedAt = new Date().toISOString();

  const report: R2CacheReport = {
    ok: true,
    generatedAt,
    cdnHost: CDN_HOST,
    configured: Boolean(zoneId && token),
    cloudflare: null,
    cdnProbe: await probeCdnSample(),
    notes: [],
  };

  if (!zoneId || !token) {
    report.notes.push(
      "CLOUDFLARE_ZONE_ID or CLOUDFLARE_API_TOKEN unset — stub report only",
    );
    return report;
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
    report.notes.push(
      err instanceof Error ? err.message : "Cloudflare query failed",
    );
  }

  return report;
}
