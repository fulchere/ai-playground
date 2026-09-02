#!/usr/bin/env npx tsx
/**
 * URL Inspection triage — one sample URL per template.
 * Usage: npm run pseo:url-triage
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { isGscConfigured } from "../../src/lib/gsc/config";
import { inspectUrl } from "../../src/lib/gsc/url-inspection";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

const SAMPLES: Array<{ template: string; path: string }> = [
  { template: "comparison", path: "/comparisons/puppeteer-vs-forgekit" },
  { template: "best_api", path: "/best-api/screenshot-api/nodejs" },
  { template: "pdf", path: "/pdf/html-to-pdf" },
  { template: "alternative", path: "/alternatives/puppeteer" },
  { template: "integration", path: "/integrations/nextjs" },
  { template: "screenshot", path: "/screenshots/google-com" },
  { template: "qr", path: "/qr-codes/event-ticket" },
  { template: "workflow", path: "/workflows/screenshot-to-slack" },
];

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
    console.error("GSC not configured. Set GOOGLE_SERVICE_ACCOUNT_JSON in .env.local");
    process.exit(1);
  }

  const results = [];
  for (const sample of SAMPLES) {
    const url = `${APP_URL}${sample.path}`;
    const result = await inspectUrl(url);
    results.push({
      template: sample.template,
      path: sample.path,
      verdict: result.verdict,
      coverageState: result.coverageState,
      indexingState: result.indexingState,
      pageFetchState: result.pageFetchState,
      googleCanonical: result.googleCanonical,
      userCanonical: result.userCanonical,
      lastCrawlTime: result.lastCrawlTime,
    });
    await new Promise((r) => setTimeout(r, 200));
  }

  console.log(JSON.stringify({ triageAt: new Date().toISOString(), results }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
