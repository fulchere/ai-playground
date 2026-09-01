#!/usr/bin/env node
/**
 * Fetch Show HN posts from Algolia using chronological windows (unbiased sample).
 *
 * Usage:
 *   node scripts/fetch-hn-show-dataset.mjs
 *   node scripts/fetch-hn-show-dataset.mjs --months 6 --out data/hn-show
 *
 * Methodology: /search_by_date with daily windows to avoid the 1,000-hit
 * relevance-ranking cap of /search per month.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ALGOLIA = "https://hn.algolia.com/api/v1";

function parseArgs(argv) {
  const out = { months: 24, outDir: join(ROOT, "data/hn-show") };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--months") out.months = Number(argv[++i]);
    else if (argv[i] === "--out") out.outDir = argv[++i];
  }
  return out;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function dayWindows(monthsBack) {
  const windows = [];
  const end = new Date();
  const start = new Date(end);
  start.setMonth(start.getMonth() - monthsBack);
  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    const dayStart = Math.floor(new Date(d).setHours(0, 0, 0, 0) / 1000);
    const dayEnd = dayStart + 86400;
    windows.push({ label: d.toISOString().slice(0, 10), start: dayStart, end: dayEnd });
  }
  return windows;
}

async function fetchDay(start, end) {
  const url =
    `${ALGOLIA}/search_by_date?tags=show_hn&hitsPerPage=1000` +
    `&numericFilters=created_at_i>=${start},created_at_i<${end}`;
  const data = await fetchJson(url);
  return (data.hits ?? []).map((h) => ({
    id: h.objectID,
    title: h.title ?? "",
    url: h.url ?? "",
    domain: (() => {
      try {
        return h.url ? new URL(h.url).hostname.replace(/^www\./, "") : "no-url";
      } catch {
        return "invalid-url";
      }
    })(),
    author: h.author ?? "",
    score: h.points ?? 0,
    comments: h.num_comments ?? 0,
    engagement: (h.points ?? 0) + (h.num_comments ?? 0) * 2,
    date: h.created_at ? h.created_at.slice(0, 10) : "",
    created_at_i: h.created_at_i ?? 0,
  }));
}

async function main() {
  const args = parseArgs(process.argv);
  const windows = dayWindows(args.months);
  const map = new Map();
  let truncatedDays = 0;

  for (const w of windows) {
    const hits = await fetchDay(w.start, w.end);
    if (hits.length >= 1000) truncatedDays++;
    for (const h of hits) map.set(h.id, h);
    process.stderr.write(`${w.label}: ${hits.length}\n`);
    await sleep(120);
  }

  const items = [...map.values()].sort((a, b) => b.created_at_i - a.created_at_i);
  const meta = {
    fetchedAt: new Date().toISOString(),
    source: "hn.algolia.com/search_by_date",
    months: args.months,
    totalUnique: items.length,
    truncatedDays,
    avgScore:
      items.length > 0
        ? Math.round((items.reduce((s, r) => s + r.score, 0) / items.length) * 10) / 10
        : 0,
    workingRate:
      items.length > 0
        ? Math.round(
            (items.filter((r) => r.score >= 30 || r.comments >= 20).length / items.length) *
              1000,
          ) / 10
        : 0,
  };

  mkdirSync(args.outDir, { recursive: true });
  const jsonPath = join(args.outDir, "show-hn-dataset.json");
  writeFileSync(jsonPath, JSON.stringify({ meta, items }, null, 2));

  const csvPath = join(args.outDir, "show-hn-dataset.csv");
  const header = "id,score,comments,engagement,date,domain,author,title,url";
  const rows = items.map((r) =>
    [
      r.id,
      r.score,
      r.comments,
      r.engagement,
      r.date,
      r.domain,
      r.author,
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.url.replace(/"/g, '""')}"`,
    ].join(","),
  );
  writeFileSync(csvPath, [header, ...rows].join("\n"));

  writeFileSync(
    join(args.outDir, "README.md"),
    `# Show HN dataset

Chronological sample from Algolia \`search_by_date\` (daily windows).

| Field | Value |
|-------|-------|
| Fetched | ${meta.fetchedAt} |
| Records | ${meta.totalUnique} |
| Months | ${meta.months} |
| Avg score | ${meta.avgScore} |
| Working rate (30+ pts or 20+ comments) | ${meta.workingRate}% |
| Truncated days (≥1000 hits) | ${meta.truncatedDays} |

Refresh weekly:

\`\`\`bash
npm run hn:fetch-dataset
\`\`\`
`,
  );

  console.log(JSON.stringify(meta, null, 2));
  console.log(`Wrote ${jsonPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
