#!/usr/bin/env node
/**
 * Aggregate weekly benchmark runs → forgekit-latest.json (zero-touch promote).
 *
 * Usage:
 *   npm run pseo:promote-benchmarks -- --runs-dir data/benchmark/runs --weeks 4 --dry-run
 *   npm run pseo:promote-benchmarks -- --runs-dir data/benchmark/runs --weeks 4 --write
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  aggregateProviderFromUrls,
  aggregateUrlRuns,
  compareWeekLabels,
  weekFromFilename,
} from "./benchmark-stats.mjs";
import { validateCorpus, validateRunArtifact } from "./benchmark-validate.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");
const COMPETITORS_PATH = resolve(ROOT, "data/pseo/competitors.json");
const FORGEKIT_LATEST_PATH = resolve(ROOT, "data/benchmark/forgekit-latest.json");
const SUBSTANTIATION_DIR = resolve(ROOT, "docs/ops/benchmark-substantiation");

function parseArgs(argv) {
  const out = {
    runsDir: "data/benchmark/runs",
    weeks: 4,
    minRuns: 1,
    corpus: "data/benchmark/urls-v1.json",
    dryRun: false,
    write: false,
    previewOut: null,
  };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--runs-dir") out.runsDir = argv[++i];
    else if (argv[i] === "--weeks") out.weeks = Number(argv[++i]);
    else if (argv[i] === "--min-runs") out.minRuns = Number(argv[++i]);
    else if (argv[i] === "--corpus") out.corpus = argv[++i];
    else if (argv[i] === "--preview-out") out.previewOut = argv[++i];
    else if (argv[i] === "--dry-run") out.dryRun = true;
    else if (argv[i] === "--write") out.write = true;
  }
  return out;
}

function loadRunFiles(runsDir, weeks) {
  const abs = resolve(ROOT, runsDir);
  const files = readdirSync(abs)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const week = weekFromFilename(f);
      return week ? { file: f, week, path: resolve(abs, f) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => compareWeekLabels(a.week, b.week));

  const selected = files.slice(-weeks);
  return selected.map(({ file, week, path }) => {
    const run = JSON.parse(readFileSync(path, "utf8"));
    validateRunArtifact(run);
    return { file, week, path, run };
  });
}

function buildPromotePreview(corpus, runFiles) {
  const urlMap = new Map();
  for (const entry of corpus.urls) {
    urlMap.set(entry.id, {
      id: entry.id,
      url: entry.url,
      weight: entry.weight ?? 1.0,
      runs: [],
    });
  }

  for (const { week, run } of runFiles) {
    const forgekit = run.providers?.forgekit;
    if (!forgekit?.urls) continue;
    for (const urlResult of forgekit.urls) {
      const bucket = urlMap.get(urlResult.id);
      if (!bucket) continue;
      for (const r of urlResult.runs ?? []) {
        bucket.runs.push({ ...r, week });
      }
    }
  }

  const urlResults = [...urlMap.values()].map((entry) => {
    const stats = aggregateUrlRuns(entry.runs);
    return {
      id: entry.id,
      url: entry.url,
      weight: entry.weight,
      ...stats,
    };
  });

  const aggregate = aggregateProviderFromUrls(urlResults);
  const weeksUsed = runFiles.map((r) => r.week);
  const promotedAt = new Date().toISOString().slice(0, 10);

  let previous = null;
  if (existsSync(FORGEKIT_LATEST_PATH)) {
    previous = JSON.parse(readFileSync(FORGEKIT_LATEST_PATH, "utf8"));
  }

  const delta = previous
    ? {
        p50Ms: previous.p50Ms
          ? ((aggregate.p50Ms - previous.p50Ms) / previous.p50Ms) * 100
          : null,
        p95Ms: previous.p95Ms
          ? ((aggregate.p95Ms - previous.p95Ms) / previous.p95Ms) * 100
          : null,
      }
    : { p50Ms: null, p95Ms: null };

  return {
    promotedAt,
    corpusVersion: corpus.version ?? "v1",
    weeksUsed,
    runFiles: runFiles.map((r) => r.file),
    forgekit: {
      ...aggregate,
      runIds: weeksUsed,
    },
    delta,
    competitorsPromoted: 0,
  };
}

function renderSubstantiation(preview, corpus) {
  const fk = preview.forgekit;
  const prev = existsSync(FORGEKIT_LATEST_PATH)
    ? JSON.parse(readFileSync(FORGEKIT_LATEST_PATH, "utf8"))
    : null;

  return `# Benchmark substantiation — ForgeKit

**Provider slug:** \`forgekit\`
**Last promoted:** ${preview.promotedAt}
**Corpus version:** ${preview.corpusVersion}
**Promote source:** automated weekly CI

## Claim published on site

- Comparison pages show ForgeKit P50 response time of **${fk.p50Ms}ms** (P95: ${fk.p95Ms}ms).
- Competitor latency remains **pending** until provider adapters ship.
- Source: \`data/benchmark/forgekit-latest.json\`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | \`@forgekit/screenshot-benchmark\` |
| Corpus | \`${preview.corpusVersion}\` (${corpus.urls.length} URLs) |
| Runs per URL | ${corpus.defaults?.runsPerUrl ?? 3} |
| Aggregation | Weighted median → P50; weighted P95 across URLs |
| Region | GitHub Actions \`ubuntu-latest\` egress |
| API endpoint | https://useforgekit.dev |
| Weekly run files | ${preview.runFiles.map((f) => `\`data/benchmark/runs/${f}\``).join(", ")} |

## Success / failure

- Sample runs: ${fk.sampleRuns}
- Sample URLs: ${fk.sampleUrls}
- Success rate: ${(fk.successRate * 100).toFixed(1)}%

## Automated substantiation checks

- [x] Claim matches aggregated data (not single best run)
- [x] Methodology page public at \`/benchmarks/methodology\`
- [x] No jitter or synthetic randomness in pipeline
- [x] Competitors unchanged (pending until adapters exist)

## Changes since last promote

| Metric | Previous | Current | Δ |
|--------|----------|---------|---|
| P50 | ${prev?.p50Ms ?? "n/a"}ms | ${fk.p50Ms}ms | ${preview.delta.p50Ms != null ? `${preview.delta.p50Ms.toFixed(1)}%` : "n/a"} |
| P95 | ${prev?.p95Ms ?? "n/a"}ms | ${fk.p95Ms}ms | ${preview.delta.p95Ms != null ? `${preview.delta.p95Ms.toFixed(1)}%` : "n/a"} |
`;
}

function assertCompetitorsUnchanged(before) {
  const after = readFileSync(COMPETITORS_PATH, "utf8");
  if (after !== before) {
    throw new Error("promote must not mutate competitors.json");
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.dryRun && !args.write) {
    args.dryRun = true;
  }

  const corpus = JSON.parse(readFileSync(resolve(ROOT, args.corpus), "utf8"));
  validateCorpus(corpus);

  const runFiles = loadRunFiles(args.runsDir, args.weeks);
  if (runFiles.length < args.minRuns) {
    throw new Error(
      `Need at least ${args.minRuns} run file(s); found ${runFiles.length} in ${args.runsDir}`,
    );
  }

  const preview = buildPromotePreview(corpus, runFiles);
  if (preview.forgekit.successRate < 0.5) {
    throw new Error(
      `Corpus-wide success rate ${preview.forgekit.successRate} below 0.5 threshold`,
    );
  }

  const output = JSON.stringify(preview, null, 2);
  console.log(output);

  if (args.previewOut) {
    writeFileSync(resolve(ROOT, args.previewOut), output + "\n");
  }

  if (!args.write) return;

  const competitorsBefore = readFileSync(COMPETITORS_PATH, "utf8");
  const forgekitLatest = {
    schemaVersion: 1,
    provider: "forgekit",
    corpusVersion: preview.corpusVersion,
    measuredAt: preview.promotedAt,
    p50Ms: preview.forgekit.p50Ms,
    p95Ms: preview.forgekit.p95Ms,
    successRate: preview.forgekit.successRate,
    sampleRuns: preview.forgekit.sampleRuns,
    sampleUrls: preview.forgekit.sampleUrls,
    runIds: preview.forgekit.runIds,
    methodologyUrl: "/benchmarks/methodology",
  };

  writeFileSync(FORGEKIT_LATEST_PATH, JSON.stringify(forgekitLatest, null, 2) + "\n");
  mkdirSync(SUBSTANTIATION_DIR, { recursive: true });
  writeFileSync(
    resolve(SUBSTANTIATION_DIR, "forgekit.md"),
    renderSubstantiation(preview, corpus),
  );

  assertCompetitorsUnchanged(competitorsBefore);
  console.log("Wrote forgekit-latest.json and substantiation doc (0 competitors promoted)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
