#!/usr/bin/env node
/** Rank top pages by GSC impressions and output enrichment candidates. */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { execSync } from "child_process";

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

let gsc = null;
if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
  try {
    const out = execSync("npx tsx scripts/pseo/gsc-monitor.ts", {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    gsc = JSON.parse(out);
  } catch {
    gsc = null;
  }
}

const pages = [];
if (gsc?.configured && gsc.segments) {
  for (const seg of gsc.segments) {
    if (seg.impressions > 0) {
      pages.push({
        template: seg.template,
        impressions: seg.impressions,
        clicks: seg.clicks,
        indexRate: seg.indexRate,
        enrichments: ["expanded_faqs", "updated_benchmarks", "community_tips"],
      });
    }
  }
  pages.sort((a, b) => b.impressions - a.impressions);
}

const top10Count = Math.max(1, Math.ceil(pages.length * 0.1));
const candidates = pages.slice(0, top10Count);

console.log(
  JSON.stringify(
    {
      action: "enrich_top10",
      configured: Boolean(gsc?.configured),
      totalSegmentsWithData: pages.length,
      candidates,
      note: gsc?.configured
        ? "Run enrichment on candidates; re-seed after JSON updates"
        : "Set GOOGLE_SERVICE_ACCOUNT_JSON for impression-ranked enrichment",
    },
    null,
    2,
  ),
);
