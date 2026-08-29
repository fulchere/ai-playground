import { getGscSiteUrl, isGscConfigured } from "@/lib/gsc/config";
import {
  buildGscReport,
  dateRange,
  fetchGscPageMetrics,
} from "@/lib/gsc/search-analytics";
import { getPublishedPagePaths } from "@/lib/pseo/page-paths";
import { getPseoDbStats } from "@/lib/pseo/db-stats";

export type PruneCandidate = {
  path: string;
  template: string;
  reason: string;
  impressions: number;
  ctr: number | null;
  position: number | null;
};

export type PruneReport = {
  configured: boolean;
  executeAllowed: boolean;
  pilotGateIndexRate: number | null;
  candidateCount: number;
  candidates: PruneCandidate[];
  note: string;
};

function pathFromGscUrl(page: string): string {
  try {
    return new URL(page).pathname;
  } catch {
    return page;
  }
}

export async function buildPruneReport(limit = 50): Promise<PruneReport> {
  if (!isGscConfigured()) {
    return {
      configured: false,
      executeAllowed: false,
      pilotGateIndexRate: null,
      candidateCount: 0,
      candidates: [],
      note: "Set GOOGLE_SERVICE_ACCOUNT_JSON for GSC-backed prune candidates",
    };
  }

  const stats = await getPseoDbStats();
  const publishedByTemplate: Record<string, number> = {};
  for (const [template, counts] of Object.entries(stats.byTemplate)) {
    publishedByTemplate[template] = counts.published;
  }

  const { startDate, endDate } = dateRange(90);
  const pageMetrics = await fetchGscPageMetrics(90);
  const report = buildGscReport(
    pageMetrics,
    publishedByTemplate,
    getGscSiteUrl(),
    startDate,
    endDate,
  );

  const indexRate = report.pilotGate.indexation.current;
  const executeAllowed = indexRate !== null && indexRate >= 0.7;

  const metricsByPath = new Map<string, { impressions: number; ctr: number; position: number }>();
  for (const row of pageMetrics) {
    const path = pathFromGscUrl(row.page);
    const existing = metricsByPath.get(path);
    if (!existing || row.impressions > existing.impressions) {
      metricsByPath.set(path, {
        impressions: row.impressions,
        ctr: row.ctr,
        position: row.position,
      });
    }
  }

  const publishedPaths = await getPublishedPagePaths();
  const candidates: PruneCandidate[] = [];

  for (const page of publishedPaths) {
    if (page.template === "hub") continue;
    const metrics = metricsByPath.get(page.path);
    const impressions = metrics?.impressions ?? 0;
    const ctr = metrics?.ctr ?? null;
    const position = metrics?.position ?? null;

    if (impressions === 0) {
      candidates.push({
        path: page.path,
        template: page.template,
        reason: "zero_impressions_90d",
        impressions,
        ctr,
        position,
      });
      continue;
    }

    if (ctr !== null && ctr < 0.005 && impressions > 0) {
      candidates.push({
        path: page.path,
        template: page.template,
        reason: "low_ctr",
        impressions,
        ctr,
        position,
      });
      continue;
    }

    if (position !== null && position >= 40 && impressions > 0) {
      candidates.push({
        path: page.path,
        template: page.template,
        reason: "position_40_plus",
        impressions,
        ctr,
        position,
      });
    }
  }

  candidates.sort((a, b) => a.impressions - b.impressions);

  return {
    configured: true,
    executeAllowed,
    pilotGateIndexRate: indexRate,
    candidateCount: candidates.length,
    candidates: candidates.slice(0, limit),
    note: executeAllowed
      ? "Pilot gate passed - review candidates before executing prune"
      : "Dry-run only until indexation ≥70%",
  };
}
