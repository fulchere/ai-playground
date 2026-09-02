#!/usr/bin/env node
/**
 * Run benchmark matrix across corpus URLs and providers.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runOnce } from "../../packages/screenshot-benchmark/bench.mjs";
import {
  aggregateProviderFromUrls,
  aggregateUrlRuns,
  isoWeekFromDate,
  weekFromFilename,
} from "./benchmark-stats.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");

function parseArgs(argv) {
  const out = {
    corpus: null,
    runs: null,
    providers: ["forgekit"],
    output: null,
  };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--corpus") out.corpus = argv[++i];
    else if (argv[i] === "--runs") out.runs = Number(argv[++i]);
    else if (argv[i] === "--providers") out.providers = argv[++i].split(",").map((p) => p.trim());
    else if (argv[i] === "--output") out.output = argv[++i];
  }
  return out;
}

function loadCorpus(corpusPath) {
  const abs = resolve(ROOT, corpusPath);
  const corpus = JSON.parse(readFileSync(abs, "utf8"));
  if (!Array.isArray(corpus.urls) || corpus.urls.length === 0) {
    throw new Error(`Corpus ${corpusPath} has no urls`);
  }
  for (const entry of corpus.urls) {
    if (!entry.id || !entry.url) {
      throw new Error(`Corpus entry missing id or url: ${JSON.stringify(entry)}`);
    }
  }
  return { corpus, abs };
}

async function runForgekitUrl(entry, runsPerUrl) {
  const runs = [];
  for (let i = 0; i < runsPerUrl; i++) {
    const result = await runOnce(entry.url);
    if (result.ok) {
      runs.push({ totalMs: result.totalMs, ok: true });
      console.log(`  ${entry.id} run ${i + 1}: ${result.totalMs}ms`);
    } else {
      runs.push({ ok: false, error: result.error });
      console.error(`  ${entry.id} run ${i + 1} failed: ${result.error}`);
    }
  }

  const stats = aggregateUrlRuns(runs);
  return {
    id: entry.id,
    url: entry.url,
    weight: entry.weight ?? 1.0,
    runs,
    ...stats,
  };
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.corpus) {
    console.error("Usage: --corpus <path> --output <path> [--runs N] [--providers forgekit]");
    process.exit(1);
  }
  if (!args.output) {
    console.error("--output is required");
    process.exit(1);
  }

  const { corpus } = loadCorpus(args.corpus);
  const runsPerUrl = args.runs ?? corpus.defaults?.runsPerUrl ?? 3;
  const measuredAt = new Date();
  const week = weekFromFilename(args.output) ?? isoWeekFromDate(measuredAt);

  const providers = {};

  for (const provider of args.providers) {
    if (provider !== "forgekit") {
      console.error(`Provider "${provider}" not supported in Phase 1`);
      process.exit(1);
    }

    console.log(`Running ${provider} (${corpus.urls.length} URLs × ${runsPerUrl} runs)`);
    const urlResults = [];
    for (const entry of corpus.urls) {
      console.log(`URL: ${entry.id} (${entry.url})`);
      urlResults.push(await runForgekitUrl(entry, runsPerUrl));
    }

    providers[provider] = {
      urls: urlResults,
      aggregate: aggregateProviderFromUrls(urlResults),
    };
  }

  const artifact = {
    schemaVersion: 1,
    week,
    measuredAt: measuredAt.toISOString(),
    corpus: {
      version: corpus.version ?? "v1",
      path: args.corpus,
      urlCount: corpus.urls.length,
    },
    config: {
      runsPerUrl,
      providers: args.providers,
    },
    providers,
  };

  const outputAbs = resolve(ROOT, args.output);
  writeFileSync(outputAbs, JSON.stringify(artifact, null, 2) + "\n");

  const summary = {
    week,
    providers: Object.fromEntries(
      Object.entries(providers).map(([name, data]) => [name, data.aggregate]),
    ),
  };
  console.log(JSON.stringify(summary, null, 2));

  const forgekitRate = providers.forgekit?.aggregate?.successRate ?? 0;
  if (forgekitRate < 0.5) {
    console.error(`Corpus-wide success rate ${forgekitRate} below 0.5 threshold`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
