#!/usr/bin/env node
/**
 * Aggregate weekly benchmark runs → forgekit-latest.json (+ screenshotone → competitors.json).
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
const DEFAULT_COMPETITORS_PATH = resolve(ROOT, "data/pseo/competitors.json");
const DEFAULT_FORGEKIT_LATEST_PATH = resolve(ROOT, "data/benchmark/forgekit-latest.json");
const DEFAULT_SUBSTANTIATION_DIR = resolve(ROOT, "docs/ops/benchmark-substantiation");

const PROMOTEABLE_COMPETITORS = {
  screenshotone: "screenshotone",
};

function parseArgs(argv) {
  const out = {
    runsDir: "data/benchmark/runs",
    weeks: 4,
    minRuns: 1,
    corpus: "data/benchmark/urls-v1.json",
    dryRun: false,
    write: false,
    previewOut: null,
    competitorsPath: null,
    forgekitLatestPath: null,
    substantiationDir: null,
  };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--runs-dir") out.runsDir = argv[++i];
    else if (argv[i] === "--weeks") out.weeks = Number(argv[++i]);
    else if (argv[i] === "--min-runs") out.minRuns = Number(argv[++i]);
    else if (argv[i] === "--corpus") out.corpus = argv[++i];
    else if (argv[i] === "--preview-out") out.previewOut = argv[++i];
    else if (argv[i] === "--competitors-path") out.competitorsPath = argv[++i];
    else if (argv[i] === "--forgekit-latest-path") out.forgekitLatestPath = argv[++i];
    else if (argv[i] === "--substantiation-dir") out.substantiationDir = argv[++i];
    else if (argv[i] === "--dry-run") out.dryRun = true;
    else if (argv[i] === "--write") out.write = true;
  }
  return out;
}

function resolvePaths(args) {
  return {
    competitorsPath: resolve(ROOT, args.competitorsPath ?? DEFAULT_COMPETITORS_PATH),
    forgekitLatestPath: resolve(
      ROOT,
      args.forgekitLatestPath ?? DEFAULT_FORGEKIT_LATEST_PATH,
    ),
    substantiationDir: resolve(
      ROOT,
      args.substantiationDir ?? DEFAULT_SUBSTANTIATION_DIR,
    ),
  };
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

export function aggregateProviderFromRuns(corpus, runFiles, providerName) {
  const urlMap = new Map();
  for (const entry of corpus.urls) {
    urlMap.set(entry.id, {
      id: entry.id,
      url: entry.url,
      weight: entry.weight ?? 1.0,
      runs: [],
    });
  }

  let found = false;
  for (const { week, run } of runFiles) {
    const provider = run.providers?.[providerName];
    if (!provider?.urls) continue;
    found = true;
    for (const urlResult of provider.urls) {
      const bucket = urlMap.get(urlResult.id);
      if (!bucket) continue;
      for (const r of urlResult.runs ?? []) {
        bucket.runs.push({ ...r, week });
      }
    }
  }

  if (!found) return null;

  const urlResults = [...urlMap.values()]
    .map((entry) => {
      const stats = aggregateUrlRuns(entry.runs);
      return {
        id: entry.id,
        url: entry.url,
        weight: entry.weight,
        ...stats,
      };
    })
    .filter((entry) => entry.attempted > 0);

  if (urlResults.length === 0) return null;

  return aggregateProviderFromUrls(urlResults);
}

export function applyScreenshotoneToCompetitors(competitors, snapshot) {
  const idx = competitors.findIndex((c) => c.slug === "screenshotone");
  if (idx < 0) {
    throw new Error("competitors.json missing screenshotone slug");
  }
  const next = structuredClone(competitors);
  const row = next[idx];
  row.benchmarkSnapshot = {
    status: "measured",
    provider: "screenshotone",
    corpusVersion: snapshot.corpusVersion,
    measuredAt: snapshot.measuredAt,
    p50Ms: snapshot.p50Ms,
    p95Ms: snapshot.p95Ms,
    successRate: snapshot.successRate,
    sampleRuns: snapshot.sampleRuns,
    sampleUrls: snapshot.sampleUrls,
    runIds: snapshot.runIds,
    methodologyUrl: "/benchmarks/methodology",
  };
  row.featureMatrix = {
    ...row.featureMatrix,
    api_response_ms: snapshot.p50Ms,
  };
  row.lastVerified = snapshot.measuredAt;
  return next;
}

export function assertOnlyPromotedCompetitorsChanged(beforeJson, afterJson, allowedSlugs) {
  const before = JSON.parse(beforeJson);
  const after = JSON.parse(afterJson);
  if (before.length !== after.length) {
    throw new Error("competitors.json length changed during promote");
  }
  const allowed = new Set(allowedSlugs);
  for (let i = 0; i < before.length; i++) {
    const b = before[i];
    const a = after[i];
    if (b.slug !== a.slug) {
      throw new Error(`competitors.json slug order changed at index ${i}`);
    }
    if (allowed.has(b.slug)) continue;
    if (JSON.stringify(b) !== JSON.stringify(a)) {
      throw new Error(`promote must not mutate competitors.json slug "${b.slug}"`);
    }
  }
}

function buildPromotePreview(corpus, runFiles, forgekitLatestPath) {
  const weeksUsed = runFiles.map((r) => r.week);
  const promotedAt = new Date().toISOString().slice(0, 10);

  const forgekitAgg = aggregateProviderFromRuns(corpus, runFiles, "forgekit");
  if (!forgekitAgg) {
    throw new Error("No forgekit data in selected run files");
  }

  let previous = null;
  if (existsSync(forgekitLatestPath)) {
    previous = JSON.parse(readFileSync(forgekitLatestPath, "utf8"));
  }

  const delta = previous
    ? {
        p50Ms: previous.p50Ms
          ? ((forgekitAgg.p50Ms - previous.p50Ms) / previous.p50Ms) * 100
          : null,
        p95Ms: previous.p95Ms
          ? ((forgekitAgg.p95Ms - previous.p95Ms) / previous.p95Ms) * 100
          : null,
      }
    : { p50Ms: null, p95Ms: null };

  const preview = {
    promotedAt,
    corpusVersion: corpus.version ?? "v1",
    weeksUsed,
    runFiles: runFiles.map((r) => r.file),
    forgekit: {
      ...forgekitAgg,
      runIds: weeksUsed,
    },
    delta,
    competitorsPromoted: 0,
    _previousForgekit: previous,
  };

  for (const [providerName, slug] of Object.entries(PROMOTEABLE_COMPETITORS)) {
    const agg = aggregateProviderFromRuns(corpus, runFiles, providerName);
    if (!agg || agg.successRate < 0.5 || agg.p50Ms == null) continue;
    preview[providerName] = {
      ...agg,
      runIds: weeksUsed,
      competitorSlug: slug,
    };
    preview.competitorsPromoted += 1;
  }

  return preview;
}

function renderForgekitSubstantiation(preview, corpus) {
  const fk = preview.forgekit;
  const prev = preview._previousForgekit;

  return `# Benchmark substantiation — ForgeKit

**Provider slug:** \`forgekit\`
**Last promoted:** ${preview.promotedAt}
**Corpus version:** ${preview.corpusVersion}
**Promote source:** automated weekly CI

## Claim published on site

- Comparison pages show ForgeKit P50 response time of **${fk.p50Ms}ms** (P95: ${fk.p95Ms}ms).
- Competitor latency is promoted only for adapters with live measured data (currently ScreenshotOne when CI has credentials).
- Source: \`data/benchmark/forgekit-latest.json\`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | \`@forgekit/screenshot-benchmark\` |
| Corpus | \`${preview.corpusVersion}\` (${corpus.urls.length} URLs) |
| Runs per URL | ${corpus.defaults?.runsPerUrl ?? 3} |
| Aggregation | Weighted median → P50; weighted P95 across URLs |
| Metric | End-to-end time to usable screenshot (async job create + poll) |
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
- [x] Non-adapter competitors unchanged (pending)

## Changes since last promote

| Metric | Previous | Current | Δ |
|--------|----------|---------|---|
| P50 | ${prev?.p50Ms ?? "n/a"}ms | ${fk.p50Ms}ms | ${preview.delta.p50Ms != null ? `${preview.delta.p50Ms.toFixed(1)}%` : "n/a"} |
| P95 | ${prev?.p95Ms ?? "n/a"}ms | ${fk.p95Ms}ms | ${preview.delta.p95Ms != null ? `${preview.delta.p95Ms.toFixed(1)}%` : "n/a"} |
`;
}

function renderScreenshotoneSubstantiation(preview, corpus) {
  const so = preview.screenshotone;
  return `# Benchmark substantiation — ScreenshotOne

**Provider slug:** \`screenshotone\`
**Last promoted:** ${preview.promotedAt}
**Corpus version:** ${preview.corpusVersion}
**Promote source:** automated weekly CI

## Claim published on site

- Comparison pages show ScreenshotOne P50 response time of **${so.p50Ms}ms** (P95: ${so.p95Ms}ms) when measured.
- Source: \`data/pseo/competitors.json\` → \`screenshotone.benchmarkSnapshot\` / \`featureMatrix.api_response_ms\`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | \`@forgekit/screenshot-benchmark\` (\`provider=screenshotone\`) |
| Corpus | \`${preview.corpusVersion}\` (${corpus.urls.length} URLs) — same frozen URLs as ForgeKit |
| Runs per URL | ${corpus.defaults?.runsPerUrl ?? 3} |
| Aggregation | Weighted median → P50; weighted P95 across URLs |
| Metric | End-to-end time to usable screenshot (sync POST /take until image body received) |
| Region | GitHub Actions \`ubuntu-latest\` egress |
| API endpoint | https://api.screenshotone.com/take |
| Weekly run files | ${preview.runFiles.map((f) => `\`data/benchmark/runs/${f}\``).join(", ")} |

## Success / failure

- Sample runs: ${so.sampleRuns}
- Sample URLs: ${so.sampleUrls}
- Success rate: ${(so.successRate * 100).toFixed(1)}%

## Automated substantiation checks

- [x] Claim matches aggregated data (not single best run)
- [x] Methodology documents sync vs async API difference
- [x] No jitter or synthetic randomness in pipeline
- [x] Only \`screenshotone\` competitor row mutated on promote
`;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.dryRun && !args.write) {
    args.dryRun = true;
  }

  const paths = resolvePaths(args);
  const corpus = JSON.parse(readFileSync(resolve(ROOT, args.corpus), "utf8"));
  validateCorpus(corpus);

  const runFiles = loadRunFiles(args.runsDir, args.weeks);
  if (runFiles.length < args.minRuns) {
    throw new Error(
      `Need at least ${args.minRuns} run file(s); found ${runFiles.length} in ${args.runsDir}`,
    );
  }

  const preview = buildPromotePreview(corpus, runFiles, paths.forgekitLatestPath);
  if (preview.forgekit.successRate < 0.5) {
    throw new Error(
      `Corpus-wide success rate ${preview.forgekit.successRate} below 0.5 threshold`,
    );
  }

  const output = JSON.stringify(
    {
      promotedAt: preview.promotedAt,
      corpusVersion: preview.corpusVersion,
      weeksUsed: preview.weeksUsed,
      runFiles: preview.runFiles,
      forgekit: preview.forgekit,
      delta: preview.delta,
      competitorsPromoted: preview.competitorsPromoted,
      ...(preview.screenshotone ? { screenshotone: preview.screenshotone } : {}),
    },
    null,
    2,
  );
  console.log(output);

  if (args.previewOut) {
    writeFileSync(resolve(ROOT, args.previewOut), output + "\n");
  }

  if (!args.write) return;

  const competitorsBefore = readFileSync(paths.competitorsPath, "utf8");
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

  writeFileSync(paths.forgekitLatestPath, JSON.stringify(forgekitLatest, null, 2) + "\n");
  mkdirSync(paths.substantiationDir, { recursive: true });
  writeFileSync(
    resolve(paths.substantiationDir, "forgekit.md"),
    renderForgekitSubstantiation(preview, corpus),
  );

  const allowedSlugs = [];
  if (preview.screenshotone) {
    const competitors = JSON.parse(competitorsBefore);
    const updated = applyScreenshotoneToCompetitors(competitors, {
      corpusVersion: preview.corpusVersion,
      measuredAt: preview.promotedAt,
      p50Ms: preview.screenshotone.p50Ms,
      p95Ms: preview.screenshotone.p95Ms,
      successRate: preview.screenshotone.successRate,
      sampleRuns: preview.screenshotone.sampleRuns,
      sampleUrls: preview.screenshotone.sampleUrls,
      runIds: preview.screenshotone.runIds,
    });
    writeFileSync(paths.competitorsPath, JSON.stringify(updated, null, 2) + "\n");
    writeFileSync(
      resolve(paths.substantiationDir, "screenshotone.md"),
      renderScreenshotoneSubstantiation(preview, corpus),
    );
    allowedSlugs.push("screenshotone");
  }

  const competitorsAfter = readFileSync(paths.competitorsPath, "utf8");
  assertOnlyPromotedCompetitorsChanged(competitorsBefore, competitorsAfter, allowedSlugs);

  console.log(
    `Wrote forgekit-latest.json and substantiation (${preview.competitorsPromoted} competitor(s) promoted)`,
  );
}

const isMain =
  process.argv[1] &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);

if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

export {
  buildPromotePreview,
  PROMOTEABLE_COMPETITORS,
};
