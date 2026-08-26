import { gscFetch } from "./client";
import {
  COMMERCIAL_TEMPLATES,
  formatIndexRate,
  templateFromPageUrl,
} from "./segments";

type SearchAnalyticsRow = {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

type SearchAnalyticsResponse = {
  rows?: SearchAnalyticsRow[];
};

export type GscPageMetrics = {
  page: string;
  template: string | null;
  clicks: number;
  impressions: number;
  ctr: number;
};

export type GscSegmentMetrics = {
  template: string;
  pagesInSearch: number;
  published: number;
  indexRate: number | null;
  clicks: number;
  impressions: number;
  ctr: number | null;
  isCommercial: boolean;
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
  };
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

export async function fetchGscPageMetrics(
  days = 28,
): Promise<GscPageMetrics[]> {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - days);

  const body = {
    startDate: isoDate(start),
    endDate: isoDate(end),
    dimensions: ["page"],
    rowLimit: 25000,
  };

  const data = await gscFetch<SearchAnalyticsResponse>(
    "/searchAnalytics/query",
    { method: "POST", body: JSON.stringify(body) },
  );

  return (data.rows ?? []).map((row) => ({
    page: row.keys[0] ?? "",
    template: templateFromPageUrl(row.keys[0] ?? ""),
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
  }));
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
    { pages: Set<string>; clicks: number; impressions: number }
  >();

  for (const row of pageMetrics) {
    if (!row.template || row.impressions <= 0) continue;
    const agg = segmentAgg.get(row.template) ?? {
      pages: new Set<string>(),
      clicks: 0,
      impressions: 0,
    };
    agg.pages.add(row.page);
    agg.clicks += row.clicks;
    agg.impressions += row.impressions;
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
    },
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
