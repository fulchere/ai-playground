#!/usr/bin/env npx tsx
/**
 * GSC segment report for CI / weekly cron.
 * Usage: npm run pseo:gsc
 *        npx tsx scripts/pseo/gsc-monitor.ts --ci
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { getGscSiteUrl, isGscConfigured } from "../../src/lib/gsc/config";
import {
  buildGscReport,
  dateRange,
  fetchGscPageMetrics,
} from "../../src/lib/gsc/search-analytics";
import { getPseoDbStats } from "../../src/lib/pseo/db-stats";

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

const ciMode = process.argv.includes("--ci");

async function main() {
  if (!isGscConfigured()) {
    const payload = {
      configured: false,
      note: "Set GOOGLE_SERVICE_ACCOUNT_JSON to enable live GSC data",
    };
    console.log(JSON.stringify(payload, null, 2));
    if (ciMode) process.exit(1);
    return;
  }

  const stats = await getPseoDbStats();
  const publishedByTemplate: Record<string, number> = {};
  for (const [template, counts] of Object.entries(stats.byTemplate)) {
    publishedByTemplate[template] = counts.published;
  }

  const { startDate, endDate } = dateRange(28);
  const pageMetrics = await fetchGscPageMetrics(28);
  const report = buildGscReport(
    pageMetrics,
    publishedByTemplate,
    getGscSiteUrl(),
    startDate,
    endDate,
  );

  console.log(JSON.stringify({ ...report, statsSource: stats.source }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
