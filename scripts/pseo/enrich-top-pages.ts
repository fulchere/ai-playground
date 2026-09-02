#!/usr/bin/env npx tsx
/**
 * Rank T0 leader pages by GSC impressions and audit enrichment gaps.
 * Usage: npm run pseo:enrich [-- --min-impressions N]
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { isGscConfigured } from "../../src/lib/gsc/config";
import { fetchGscPageMetrics } from "../../src/lib/gsc/search-analytics";
import { templateFromPageUrl } from "../../src/lib/gsc/segments";
import {
  auditLeaderPage,
  buildAuditSeedBundle,
  FALLBACK_LEADER_PATHS,
  selectLeaderCount,
  suggestedActions,
  T0_TEMPLATES,
} from "../../src/lib/pseo/enrich-audit";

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

function parseMinImpressions(): number {
  const idx = process.argv.indexOf("--min-impressions");
  if (idx === -1 || !process.argv[idx + 1]) return 0;
  const n = Number.parseInt(process.argv[idx + 1], 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function pathFromGscPage(pageUrl: string): string {
  try {
    return new URL(pageUrl).pathname;
  } catch {
    return pageUrl;
  }
}

function pathToTemplate(path: string): string | null {
  if (path.startsWith("/comparisons/")) return "comparison";
  if (path.startsWith("/alternatives/")) return "alternative";
  if (path.startsWith("/integrations/")) return "integration";
  if (path.startsWith("/best-api/")) return "best_api";
  if (path.startsWith("/pdf/")) return "pdf";
  if (path.startsWith("/workflows/")) return "workflow";
  return null;
}

loadEnvLocal();

async function main() {
  const minImpressions = parseMinImpressions();
  const bundle = buildAuditSeedBundle();
  const configured = isGscConfigured();

  let leaderPaths: Array<{
    path: string;
    impressions: number;
    clicks: number;
    template: string | null;
  }> = [];

  if (configured) {
    const metrics = await fetchGscPageMetrics(28);
    const t0Pages = metrics
      .map((row) => ({
        path: pathFromGscPage(row.page),
        template: row.template ?? templateFromPageUrl(row.page),
        impressions: row.impressions,
        clicks: row.clicks,
      }))
      .filter((row) => row.template && T0_TEMPLATES.has(row.template))
      .filter((row) => row.impressions >= minImpressions)
      .sort((a, b) => b.impressions - a.impressions);

    const count = selectLeaderCount(t0Pages.length);
    leaderPaths = t0Pages.slice(0, count);
  }

  if (leaderPaths.length === 0) {
    leaderPaths = FALLBACK_LEADER_PATHS.map((path) => ({
      path,
      impressions: 0,
      clicks: 0,
      template: pathToTemplate(path),
    }));
  }

  const leaders = leaderPaths.map((row) => {
    const audit = auditLeaderPage(row.path, bundle, {
      impressions: row.impressions,
      clicks: row.clicks,
    });
    return {
      ...audit,
      suggestedActions: suggestedActions(audit),
    };
  });

  const underEnriched = leaders.filter((a) => a.underEnriched);

  console.log(
    JSON.stringify(
      {
        action: "enrich_t0_leaders",
        configured,
        minImpressions,
        leaderCount: leaders.length,
        underEnrichedCount: underEnriched.length,
        leaders,
        underEnriched,
        note: configured
          ? "Update JSON for underEnriched paths, then npm run pseo:seed -- --dry-run"
          : "GSC unavailable — auditing fallback leader paths only",
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
