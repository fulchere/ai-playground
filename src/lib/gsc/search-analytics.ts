import { gscFetch } from "./client";
import {
  COMMERCIAL_TEMPLATES,
  formatIndexRate,
  templateFromPageUrl,
} from "./segments";

export type GscSearchType =
  | "web"
  | "image"
  | "video"
  | "news"
  | "discover"
  | "googleNews";

export type SearchAnalyticsRow = {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type SearchAnalyticsResponse = {
  rows?: SearchAnalyticsRow[];
  responseAggregationType?: string;
  metadata?: {
    first_incomplete_date?: string;
    first_incomplete_hour?: string;
  };
};

export type SearchAnalyticsQueryParams = {
  startDate: string;
  endDate: string;
  dimensions?: string[];
  type?: GscSearchType;
  dataState?: "final" | "all" | "hourly_all";
  rowLimit?: number;
  startRow?: number;
  dimensionFilterGroups?: Array<{
    groupType?: string;
    filters: Array<{
      dimension: string;
      operator?: string;
      expression: string;
    }>;
  }>;
};

export type GscPageMetrics = {
  page: string;
  template: string | null;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscSegmentMetrics = {
  template: string;
  pagesInSearch: number;
  published: number;
  indexRate: number | null;
  clicks: number;
  impressions: number;
  ctr: number | null;
  avgPosition: number | null;
  isCommercial: boolean;
};

export type GscDatePoint = {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscPositionBucket = {
  bucket: string;
  count: number;
};

export type GscQueryRow = {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscCannibalizationRow = {
  query: string;
  pageCount: number;
  pages: Array<{ page: string; clicks: number; impressions: number }>;
};

export type GscDimensionRow = {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscReport = {
  configured: true;
  siteUrl: string;
  startDate: string;
  endDate: string;
  fetchedAt: string;
  totals: {
    pagesInSearch: number;
    published: number;
    indexRate: number | null;
    clicks: number;
    impressions: number;
    ctr: number | null;
    avgPosition: number | null;
  };
  positionBuckets: GscPositionBucket[];
  segments: GscSegmentMetrics[];
  pilotGate: {
    indexation: { target: number; current: number | null; passed: boolean | null };
    ctrInformational: { target: number; current: number | null; passed: boolean | null };
    ctrCommercial: { target: number; current: number | null; passed: boolean | null };
  };
};

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function dateRange(days: number): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  return { startDate: isoDate(start), endDate: isoDate(end) };
}

export async function querySearchAnalytics(
  params: SearchAnalyticsQueryParams,
): Promise<SearchAnalyticsResponse> {
  const body: Record<string, unknown> = {
    startDate: params.startDate,
    endDate: params.endDate,
    rowLimit: params.rowLimit ?? 25000,
  };
  if (params.dimensions?.length) body.dimensions = params.dimensions;
  if (params.type) body.type = params.type;
  if (params.dataState) body.dataState = params.dataState;
  if (params.startRow) body.startRow = params.startRow;
  if (params.dimensionFilterGroups?.length) {
    body.dimensionFilterGroups = params.dimensionFilterGroups;
  }

  return gscFetch<SearchAnalyticsResponse>("/searchAnalytics/query", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchGscPageMetrics(days = 28): Promise<GscPageMetrics[]> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    dimensions: ["page"],
    rowLimit: 25000,
  });

  return (data.rows ?? []).map((row) => ({
    page: row.keys[0] ?? "",
    template: templateFromPageUrl(row.keys[0] ?? ""),
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
    position: row.position,
  }));
}

export async function fetchGscDateSeries(days = 28): Promise<GscDatePoint[]> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    dimensions: ["date"],
    rowLimit: 400,
  });

  return (data.rows ?? [])
    .map((row) => ({
      date: row.keys[0] ?? "",
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      position: row.position,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function fetchGscTopQueries(
  days = 28,
  limit = 25,
): Promise<GscQueryRow[]> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    dimensions: ["query"],
    rowLimit: limit,
  });

  return (data.rows ?? []).map((row) => ({
    query: row.keys[0] ?? "",
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
    position: row.position,
  }));
}

export async function fetchGscQueryPageRows(days = 28): Promise<
  Array<{ query: string; page: string; clicks: number; impressions: number }>
> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    dimensions: ["query", "page"],
    rowLimit: 25000,
  });

  return (data.rows ?? []).map((row) => ({
    query: row.keys[0] ?? "",
    page: row.keys[1] ?? "",
    clicks: row.clicks,
    impressions: row.impressions,
  }));
}

export function buildCannibalizationRows(
  rows: Array<{ query: string; page: string; clicks: number; impressions: number }>,
  limit = 15,
): GscCannibalizationRow[] {
  const byQuery = new Map<
    string,
    Array<{ page: string; clicks: number; impressions: number }>
  >();

  for (const row of rows) {
    if (!row.query || row.impressions <= 0) continue;
    const pages = byQuery.get(row.query) ?? [];
    pages.push({ page: row.page, clicks: row.clicks, impressions: row.impressions });
    byQuery.set(row.query, pages);
  }

  return [...byQuery.entries()]
    .filter(([, pages]) => pages.length >= 2)
    .map(([query, pages]) => ({
      query,
      pageCount: pages.length,
      pages: pages.sort((a, b) => b.impressions - a.impressions).slice(0, 5),
    }))
    .sort((a, b) => b.pageCount - a.pageCount)
    .slice(0, limit);
}

export async function fetchGscDimensionBreakdown(
  dimension: "device" | "country",
  days = 28,
  limit = 10,
): Promise<GscDimensionRow[]> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    dimensions: [dimension],
    rowLimit: limit,
  });

  return (data.rows ?? []).map((row) => ({
    key: row.keys[0] ?? "",
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
    position: row.position,
  }));
}

export async function fetchGscSearchAppearances(
  days = 28,
): Promise<GscDimensionRow[]> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    dimensions: ["searchAppearance"],
    rowLimit: 50,
  });

  return (data.rows ?? []).map((row) => ({
    key: row.keys[0] ?? "",
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
    position: row.position,
  }));
}

export async function fetchGscImageSearchMetrics(days = 28): Promise<{
  clicks: number;
  impressions: number;
  pagesInSearch: number;
}> {
  const { startDate, endDate } = dateRange(days);
  const data = await querySearchAnalytics({
    startDate,
    endDate,
    type: "image",
    dimensions: ["page"],
    rowLimit: 25000,
  });

  const pages = new Set<string>();
  let clicks = 0;
  let impressions = 0;
  for (const row of data.rows ?? []) {
    if (row.impressions > 0) pages.add(row.keys[0] ?? "");
    clicks += row.clicks;
    impressions += row.impressions;
  }

  return { clicks, impressions, pagesInSearch: pages.size };
}

export async function fetchGscHourlyFresh(): Promise<
  Array<{ hour: string; clicks: number; impressions: number }>
> {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 2);

  const data = await querySearchAnalytics({
    startDate: isoDate(start),
    endDate: isoDate(end),
    dataState: "hourly_all",
    dimensions: ["hour"],
    rowLimit: 72,
  });

  return (data.rows ?? [])
    .map((row) => ({
      hour: row.keys[0] ?? "",
      clicks: row.clicks,
      impressions: row.impressions,
    }))
    .sort((a, b) => a.hour.localeCompare(b.hour));
}

export function computePositionBuckets(
  pageMetrics: GscPageMetrics[],
): GscPositionBucket[] {
  const buckets = [
    { bucket: "1–3", min: 1, max: 3, count: 0 },
    { bucket: "4–10", min: 4, max: 10, count: 0 },
    { bucket: "11–20", min: 11, max: 20, count: 0 },
    { bucket: "21+", min: 21, max: Infinity, count: 0 },
  ];

  for (const row of pageMetrics) {
    if (row.impressions <= 0) continue;
    const pos = row.position;
    const bucket = buckets.find((b) => pos >= b.min && pos <= b.max);
    if (bucket) bucket.count++;
  }

  return buckets.map(({ bucket, count }) => ({ bucket, count }));
}

export function computeWeightedAvgPosition(
  pageMetrics: GscPageMetrics[],
): number | null {
  let weighted = 0;
  let impressions = 0;
  for (const row of pageMetrics) {
    if (row.impressions <= 0) continue;
    weighted += row.position * row.impressions;
    impressions += row.impressions;
  }
  if (impressions <= 0) return null;
  return Math.round((weighted / impressions) * 10) / 10;
}

export function findZeroImpressionPages(
  publishedPaths: Array<{ path: string; template: string; url: string }>,
  pageMetrics: GscPageMetrics[],
  limit = 20,
): Array<{ path: string; template: string }> {
  const withImpressions = new Set<string>();
  for (const row of pageMetrics) {
    if (row.impressions > 0) {
      try {
        withImpressions.add(new URL(row.page).pathname);
      } catch {
        withImpressions.add(row.page);
      }
    }
  }

  return publishedPaths
    .filter((p) => !withImpressions.has(p.path))
    .slice(0, limit)
    .map((p) => ({ path: p.path, template: p.template }));
}

export function buildGscReport(
  pageMetrics: GscPageMetrics[],
  publishedByTemplate: Record<string, number>,
  siteUrl: string,
  startDate: string,
  endDate: string,
): GscReport {
  const segmentAgg = new Map<
    string,
    { pages: Set<string>; clicks: number; impressions: number; positionSum: number }
  >();

  for (const row of pageMetrics) {
    if (!row.template || row.impressions <= 0) continue;
    const agg = segmentAgg.get(row.template) ?? {
      pages: new Set<string>(),
      clicks: 0,
      impressions: 0,
      positionSum: 0,
    };
    agg.pages.add(row.page);
    agg.clicks += row.clicks;
    agg.impressions += row.impressions;
    agg.positionSum += row.position * row.impressions;
    segmentAgg.set(row.template, agg);
  }

  const segments: GscSegmentMetrics[] = Object.entries(publishedByTemplate)
    .filter(([t]) => t !== "hub")
    .map(([template, published]) => {
      const agg = segmentAgg.get(template);
      const pagesInSearch = agg?.pages.size ?? 0;
      const clicks = agg?.clicks ?? 0;
      const impressions = agg?.impressions ?? 0;
      return {
        template,
        pagesInSearch,
        published,
        indexRate: formatIndexRate(pagesInSearch, published),
        clicks,
        impressions,
        ctr: impressions > 0 ? clicks / impressions : null,
        avgPosition:
          impressions > 0 && agg
            ? Math.round((agg.positionSum / impressions) * 10) / 10
            : null,
        isCommercial: COMMERCIAL_TEMPLATES.has(template),
      };
    })
    .sort((a, b) => b.published - a.published);

  const totalPublished = segments.reduce((s, x) => s + x.published, 0);
  const allPages = new Set<string>();
  let totalClicks = 0;
  let totalImpressions = 0;
  for (const row of pageMetrics) {
    if (row.impressions > 0) allPages.add(row.page);
    totalClicks += row.clicks;
    totalImpressions += row.impressions;
  }

  const informational = segments.filter((s) => !s.isCommercial);
  const commercial = segments.filter((s) => s.isCommercial);

  const weightedCtr = (items: GscSegmentMetrics[]) => {
    const imp = items.reduce((s, x) => s + x.impressions, 0);
    const clk = items.reduce((s, x) => s + x.clicks, 0);
    return imp > 0 ? clk / imp : null;
  };

  const indexRate = formatIndexRate(allPages.size, totalPublished);
  const ctrInfo = weightedCtr(informational);
  const ctrComm = weightedCtr(commercial);

  return {
    configured: true,
    siteUrl,
    startDate,
    endDate,
    fetchedAt: new Date().toISOString(),
    totals: {
      pagesInSearch: allPages.size,
      published: totalPublished,
      indexRate,
      clicks: totalClicks,
      impressions: totalImpressions,
      ctr: totalImpressions > 0 ? totalClicks / totalImpressions : null,
      avgPosition: computeWeightedAvgPosition(pageMetrics),
    },
    positionBuckets: computePositionBuckets(pageMetrics),
    segments,
    pilotGate: {
      indexation: {
        target: 0.7,
        current: indexRate,
        passed: indexRate === null ? null : indexRate >= 0.7,
      },
      ctrInformational: {
        target: 0.015,
        current: ctrInfo,
        passed: ctrInfo === null ? null : ctrInfo >= 0.015,
      },
      ctrCommercial: {
        target: 0.025,
        current: ctrComm,
        passed: ctrComm === null ? null : ctrComm >= 0.025,
      },
    },
  };
}
