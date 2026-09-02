import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { getGscSiteUrl } from "@/lib/gsc/config";
import type { GscReport } from "@/lib/gsc/search-analytics";
import type { UrlInspectionResult } from "@/lib/gsc/url-inspection";

export type GscSnapshotHistoryRow = {
  date: string;
  indexRate: number | null;
  trueIndexRate: number | null;
  impressions: number;
  clicks: number;
  avgPosition: number | null;
};

export const CRAWLED_NOT_INDEXED_STATE = "Crawled - currently not indexed";

export type GscInspectionSummary = {
  lastRun: string | null;
  inspectedCount: number;
  passCount: number;
  trueIndexRate: number | null;
  inspectedIndexRate: number | null;
  crawledNotIndexedCount: number;
  crawledNotIndexedRate: number | null;
  coverageStates: Array<{ state: string; count: number }>;
  canonicalMismatches: Array<{ url: string; google: string; user: string }>;
  staleCrawlCount: number;
  fetchErrorCount: number;
  byTemplate: Array<{ template: string; pass: number; total: number }>;
};

export async function saveGscDailySnapshot(
  report: GscReport,
  trueIndexRate: number | null,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;

  const supabase = createServiceClient();
  const snapshotDate = report.endDate;
  const siteUrl = getGscSiteUrl();

  await supabase.from("gsc_daily_snapshots").upsert(
    {
      snapshot_date: snapshotDate,
      site_url: siteUrl,
      pages_in_search: report.totals.pagesInSearch,
      pages_indexed: null,
      published_count: report.totals.published,
      total_clicks: report.totals.clicks,
      total_impressions: report.totals.impressions,
      index_rate: report.totals.indexRate,
      true_index_rate: trueIndexRate,
      avg_position: report.totals.avgPosition,
      report_json: report,
    },
    { onConflict: "snapshot_date,site_url" },
  );
}

export async function loadGscSnapshotHistory(
  limit = 90,
): Promise<GscSnapshotHistoryRow[]> {
  if (!isSupabaseServiceConfigured()) return [];

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("gsc_daily_snapshots")
    .select(
      "snapshot_date, index_rate, true_index_rate, total_impressions, total_clicks, avg_position",
    )
    .eq("site_url", getGscSiteUrl())
    .order("snapshot_date", { ascending: false })
    .limit(limit);

  return (data ?? [])
    .map((row) => ({
      date: row.snapshot_date as string,
      indexRate: row.index_rate != null ? Number(row.index_rate) : null,
      trueIndexRate:
        row.true_index_rate != null ? Number(row.true_index_rate) : null,
      impressions: row.total_impressions as number,
      clicks: row.total_clicks as number,
      avgPosition: row.avg_position != null ? Number(row.avg_position) : null,
    }))
    .reverse();
}

export async function upsertUrlInspections(
  results: UrlInspectionResult[],
): Promise<void> {
  if (!isSupabaseServiceConfigured() || results.length === 0) return;

  const supabase = createServiceClient();
  const rows = results.map((r) => ({
    url: r.url,
    path: r.path,
    template: r.template,
    verdict: r.verdict,
    coverage_state: r.coverageState,
    indexing_state: r.indexingState,
    robots_txt_state: r.robotsTxtState,
    page_fetch_state: r.pageFetchState,
    google_canonical: r.googleCanonical,
    user_canonical: r.userCanonical,
    last_crawl_time: r.lastCrawlTime,
    rich_results_verdict: r.richResultsVerdict,
    rich_result_types: r.richResultTypes,
    inspected_at: new Date().toISOString(),
  }));

  await supabase.from("gsc_url_inspections").upsert(rows, { onConflict: "url" });
}

export async function loadInspectionSummary(
  publishedCount: number,
): Promise<GscInspectionSummary> {
  const empty: GscInspectionSummary = {
    lastRun: null,
    inspectedCount: 0,
    passCount: 0,
    trueIndexRate: null,
    inspectedIndexRate: null,
    crawledNotIndexedCount: 0,
    crawledNotIndexedRate: null,
    coverageStates: [],
    canonicalMismatches: [],
    staleCrawlCount: 0,
    fetchErrorCount: 0,
    byTemplate: [],
  };

  if (!isSupabaseServiceConfigured()) return empty;

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("gsc_url_inspections")
    .select("*")
    .order("inspected_at", { ascending: false });

  if (!data?.length) return empty;

  const coverageMap = new Map<string, number>();
  const templateMap = new Map<string, { pass: number; total: number }>();
  const canonicalMismatches: GscInspectionSummary["canonicalMismatches"] = [];
  let staleCrawlCount = 0;
  let fetchErrorCount = 0;
  let passCount = 0;
  let crawledNotIndexedCount = 0;

  const staleCutoff = new Date();
  staleCutoff.setDate(staleCutoff.getDate() - 30);

  for (const row of data) {
    if (row.verdict === "PASS") passCount++;

    const state = (row.coverage_state as string) ?? "Unknown";
    coverageMap.set(state, (coverageMap.get(state) ?? 0) + 1);
    if (state === CRAWLED_NOT_INDEXED_STATE) crawledNotIndexedCount++;

    const template = (row.template as string) ?? "unknown";
    const t = templateMap.get(template) ?? { pass: 0, total: 0 };
    t.total++;
    if (row.verdict === "PASS") t.pass++;
    templateMap.set(template, t);

    const google = row.google_canonical as string | null;
    const user = row.user_canonical as string | null;
    if (google && user && google.replace(/\/$/, "") !== user.replace(/\/$/, "")) {
      canonicalMismatches.push({ url: row.url as string, google, user });
    }

    const crawl = row.last_crawl_time as string | null;
    if (!crawl || new Date(crawl) < staleCutoff) staleCrawlCount++;

    const fetchState = row.page_fetch_state as string | null;
    if (
      fetchState &&
      fetchState !== "SUCCESSFUL" &&
      fetchState !== "PAGE_FETCH_STATE_UNSPECIFIED"
    ) {
      fetchErrorCount++;
    }
  }

  const trueIndexRate =
    publishedCount > 0
      ? Math.round((passCount / publishedCount) * 1000) / 1000
      : null;

  const inspectedIndexRate =
    data.length > 0
      ? Math.round((passCount / data.length) * 1000) / 1000
      : null;

  const crawledNotIndexedRate =
    data.length > 0
      ? Math.round((crawledNotIndexedCount / data.length) * 1000) / 1000
      : null;

  return {
    lastRun: data[0].inspected_at as string,
    inspectedCount: data.length,
    passCount,
    trueIndexRate,
    inspectedIndexRate,
    crawledNotIndexedCount,
    crawledNotIndexedRate,
    coverageStates: [...coverageMap.entries()]
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count),
    canonicalMismatches: canonicalMismatches.slice(0, 10),
    staleCrawlCount,
    fetchErrorCount,
    byTemplate: [...templateMap.entries()]
      .map(([template, counts]) => ({ template, ...counts }))
      .sort((a, b) => b.total - a.total),
  };
}

export async function getUrlsForInspection(
  publishedPaths: Array<{ url: string; priority: boolean }>,
  dailyLimit = 300,
  priorityCap = 50,
): Promise<string[]> {
  const priorityUrls = publishedPaths.filter((p) => p.priority).map((p) => p.url);
  const cappedPriority = priorityUrls.slice(0, priorityCap);
  const nonPriority = publishedPaths.filter((p) => !p.priority);

  if (!isSupabaseServiceConfigured()) {
    return [...new Set([...cappedPriority, ...nonPriority.map((p) => p.url)])].slice(
      0,
      dailyLimit,
    );
  }

  const supabase = createServiceClient();
  const { data: inspected } = await supabase
    .from("gsc_url_inspections")
    .select("url, inspected_at")
    .order("inspected_at", { ascending: true, nullsFirst: true });

  const inspectedAt = new Map(
    (inspected ?? []).map((r) => [r.url as string, r.inspected_at as string]),
  );

  const rotate = nonPriority
    .sort((a, b) => {
      const aTime = inspectedAt.get(a.url);
      const bTime = inspectedAt.get(b.url);
      if (!aTime && bTime) return -1;
      if (aTime && !bTime) return 1;
      if (!aTime && !bTime) return 0;
      return new Date(aTime!).getTime() - new Date(bTime!).getTime();
    })
    .slice(0, Math.max(0, dailyLimit - cappedPriority.length))
    .map((p) => p.url);

  return [...new Set([...cappedPriority, ...rotate])].slice(0, dailyLimit);
}
