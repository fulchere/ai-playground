import { unstable_cache } from "next/cache";
import { getGscSiteUrl, isGscConfigured } from "@/lib/gsc/config";
import {
  buildGscReport,
  fetchGscPageMetrics,
  type GscReport,
} from "@/lib/gsc/search-analytics";
import type { PseoDbStats } from "@/lib/pseo/db-stats";

export type GscDashboardData =
  | { configured: false; setupHint: string }
  | GscReport;

async function fetchGscReport(
  publishedByTemplate: Record<string, number>,
): Promise<GscReport> {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 28);

  const pageMetrics = await fetchGscPageMetrics(28);
  return buildGscReport(
    pageMetrics,
    publishedByTemplate,
    getGscSiteUrl(),
    start.toISOString().slice(0, 10),
    end.toISOString().slice(0, 10),
  );
}

const getCachedGscReport = unstable_cache(
  fetchGscReport,
  ["gsc-search-analytics-report"],
  { revalidate: 3600 },
);

export async function getGscDashboardData(
  dbStats: PseoDbStats,
): Promise<GscDashboardData> {
  if (!isGscConfigured()) {
    return {
      configured: false,
      setupHint:
        "Set GOOGLE_SERVICE_ACCOUNT_JSON and add the service account email as a user in Google Search Console (domain property useforgekit.dev).",
    };
  }

  const publishedByTemplate: Record<string, number> = {};
  for (const [template, counts] of Object.entries(dbStats.byTemplate)) {
    publishedByTemplate[template] = counts.published;
  }

  try {
    return await getCachedGscReport(publishedByTemplate);
  } catch (err) {
    const message = err instanceof Error ? err.message : "GSC fetch failed";
    return { configured: false, setupHint: message };
  }
}
