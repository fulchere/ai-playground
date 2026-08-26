#!/usr/bin/env npx tsx
/**
 * GSC segment report for CI / weekly cron.
 * Usage: npm run pseo:gsc
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { getGscSiteUrl, isGscConfigured } from "../../src/lib/gsc/config";
import {
  buildGscReport,
  fetchGscPageMetrics,
} from "../../src/lib/gsc/search-analytics";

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

async function main() {
  if (!isGscConfigured()) {
    console.log(
      JSON.stringify(
        {
          configured: false,
          note: "Set GOOGLE_SERVICE_ACCOUNT_JSON to enable live GSC data",
        },
        null,
        2,
      ),
    );
    return;
  }

  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 28);

  const pageMetrics = await fetchGscPageMetrics(28);

  // Default published counts from JSON corpus when DB unavailable
  const publishedByTemplate: Record<string, number> = {
    screenshot: 1003,
    comparison: 12,
    alternative: 12,
    pdf: 10,
    qr: 200,
    integration: 100,
    best_api: 84,
  };

  const report = buildGscReport(
    pageMetrics,
    publishedByTemplate,
    getGscSiteUrl(),
    start.toISOString().slice(0, 10),
    end.toISOString().slice(0, 10),
  );

  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
