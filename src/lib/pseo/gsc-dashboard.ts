import { unstable_cache } from "next/cache";
import { getGscSiteUrl, isGscConfigured } from "@/lib/gsc/config";
import { fetchCruxOriginSummary, type CruxOriginSummary } from "@/lib/gsc/crux";
import { fetchGscSitemaps, type GscSitemapEntry } from "@/lib/gsc/sitemaps";
import {
  buildCannibalizationRows,
  buildGscReport,
  dateRange,
  fetchGscDateSeries,
  fetchGscDimensionBreakdown,
  fetchGscHourlyFresh,
  fetchGscImageSearchMetrics,
  fetchGscPageMetrics,
  fetchGscQueryPageRows,
  fetchGscSearchAppearances,
  fetchGscTopQueries,
  findZeroImpressionPages,
  type GscCannibalizationRow,
  type GscDatePoint,
  type GscDimensionRow,
  type GscQueryRow,
  type GscReport,
} from "@/lib/gsc/search-analytics";
import {
  loadGscSnapshotHistory,
  loadInspectionSummary,
  type GscInspectionSummary,
  type GscSnapshotHistoryRow,
} from "@/lib/pseo/gsc-persistence";
import { getPublishedPagePaths } from "@/lib/pseo/page-paths";
import type { PseoDbStats } from "@/lib/pseo/db-stats";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";

export type PseoPathEngagement = {
  pathPrefix: string;
  pageviews: number;
  uniqueVisitors: number;
};

export type PseoGscDashboard =
  | { configured: false; setupHint: string }
  | (GscReport & {
      dateSeries: GscDatePoint[];
      snapshotHistory: GscSnapshotHistoryRow[];
      sitemaps: GscSitemapEntry[];
      zeroImpressionCount: number;
      zeroImpressionPages: Array<{ path: string; template: string }>;
      inspection: GscInspectionSummary;
      topQueries: GscQueryRow[];
      cannibalization: GscCannibalizationRow[];
      deviceBreakdown: GscDimensionRow[];
      countryBreakdown: GscDimensionRow[];
      imageSearch: { clicks: number; impressions: number; pagesInSearch: number };
      searchAppearances: GscDimensionRow[];
      hourlyFresh: Array<{ hour: string; clicks: number; impressions: number }>;
      crux: CruxOriginSummary;
      pathEngagement: PseoPathEngagement[];
    });

async function loadPathEngagement(): Promise<PseoPathEngagement[]> {
  if (!isSupabaseServiceConfigured()) return [];

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase.rpc("pseo_path_visits", { p_days: 28 });
    if (error) return [];
    return (data ?? []).map((row: {
      path_prefix: string;
      pageviews: number;
      unique_visitors: number;
    }) => ({
      pathPrefix: row.path_prefix,
      pageviews: Number(row.pageviews),
      uniqueVisitors: Number(row.unique_visitors),
    }));
  } catch {
    return [];
  }
}

async function fetchFullDashboard(
  publishedByTemplate: Record<string, number>,
  publishedCount: number,
): Promise<PseoGscDashboard> {
  const { startDate, endDate } = dateRange(28);

  const [
    pageMetrics,
    dateSeries,
    sitemaps,
    publishedPaths,
    snapshotHistory,
    topQueries,
    queryPageRows,
    deviceBreakdown,
    countryBreakdown,
    imageSearch,
    searchAppearances,
    hourlyFresh,
    crux,
    pathEngagement,
    inspection,
  ] = await Promise.all([
    fetchGscPageMetrics(28),
    fetchGscDateSeries(28),
    fetchGscSitemaps().catch(() => [] as GscSitemapEntry[]),
    getPublishedPagePaths(),
    loadGscSnapshotHistory(90),
    fetchGscTopQueries(28, 20).catch(() => [] as GscQueryRow[]),
    fetchGscQueryPageRows(28).catch(() => []),
    fetchGscDimensionBreakdown("device", 28, 5).catch(() => [] as GscDimensionRow[]),
    fetchGscDimensionBreakdown("country", 28, 10).catch(() => [] as GscDimensionRow[]),
    fetchGscImageSearchMetrics(28).catch(() => ({
      clicks: 0,
      impressions: 0,
      pagesInSearch: 0,
    })),
    fetchGscSearchAppearances(28).catch(() => [] as GscDimensionRow[]),
    fetchGscHourlyFresh().catch(() => []),
    fetchCruxOriginSummary(),
    loadPathEngagement(),
    loadInspectionSummary(publishedCount),
  ]);

  const report = buildGscReport(
    pageMetrics,
    publishedByTemplate,
    getGscSiteUrl(),
    startDate,
    endDate,
  );

  const zeroImpressionPages = findZeroImpressionPages(publishedPaths, pageMetrics, 20);
  const zeroImpressionCount = publishedPaths.filter((p) => {
    const withImpressions = new Set(
      pageMetrics
        .filter((m) => m.impressions > 0)
        .map((m) => {
          try {
            return new URL(m.page).pathname;
          } catch {
            return m.page;
          }
        }),
    );
    return !withImpressions.has(p.path);
  }).length;

  return {
    ...report,
    dateSeries,
    snapshotHistory,
    sitemaps,
    zeroImpressionCount,
    zeroImpressionPages,
    inspection,
    topQueries,
    cannibalization: buildCannibalizationRows(queryPageRows),
    deviceBreakdown,
    countryBreakdown,
    imageSearch,
    searchAppearances,
    hourlyFresh,
    crux,
    pathEngagement,
  };
}

const getCachedDashboard = unstable_cache(
  fetchFullDashboard,
  ["pseo-gsc-dashboard"],
  { revalidate: 3600 },
);

export async function getPseoGscDashboard(
  dbStats: PseoDbStats,
): Promise<PseoGscDashboard> {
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
    return await getCachedDashboard(publishedByTemplate, dbStats.published);
  } catch (err) {
    const message = err instanceof Error ? err.message : "GSC fetch failed";
    return { configured: false, setupHint: message };
  }
}

/** Back-compat alias used by existing imports. */
export type GscDashboardData = PseoGscDashboard;

export async function getGscDashboardData(
  dbStats: PseoDbStats,
): Promise<PseoGscDashboard> {
  return getPseoGscDashboard(dbStats);
}
