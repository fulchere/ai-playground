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

const SUPPORTED_PROVIDERS = new Set(["forgekit", "screenshotone"]);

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

function providerReady(corpus, provider) {
  if (!SUPPORTED_PROVIDERS.has(provider)) {
    return { ok: false, reason: "unsupported" };
  }
  const meta = corpus.providers?.[provider];
  if (meta?.enabled === false) {
    return { ok: false, reason: "disabled" };
  }
  const requiredEnv = meta?.env ?? [];
  for (const name of requiredEnv) {
    if (!process.env[name]) {
      return { ok: false, reason: "missing_env", env: name };
    }
  }
  return { ok: true };
}

async function runProviderUrl(provider, entry, runsPerUrl) {
  const runs = [];
  for (let i = 0; i < runsPerUrl; i++) {
    const result = await runOnce(entry.url, { provider });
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
    console.error(
      "Usage: --corpus <path> --output <path> [--runs N] [--providers forgekit,screenshotone]",
    );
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
  const skipped = {};
  const ranProviders = [];

  for (const provider of args.providers) {
    const ready = providerReady(corpus, provider);
    if (!ready.ok) {
      console.log(
        `Skipping ${provider}: ${ready.reason}${ready.env ? ` (${ready.env})` : ""}`,
      );
      skipped[provider] = {
        skipped: ready.reason,
        ...(ready.env ? { env: ready.env } : {}),
      };
      continue;
    }

    console.log(`Running ${provider} (${corpus.urls.length} URLs × ${runsPerUrl} runs)`);
    const urlResults = [];
    for (const entry of corpus.urls) {
      console.log(`URL: ${entry.id} (${entry.url})`);
      urlResults.push(await runProviderUrl(provider, entry, runsPerUrl));
    }

    providers[provider] = {
      urls: urlResults,
      aggregate: aggregateProviderFromUrls(urlResults),
    };
    ranProviders.push(provider);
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
      providers: ranProviders,
      requestedProviders: args.providers,
      ...(Object.keys(skipped).length > 0 ? { skipped } : {}),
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
    skipped: Object.keys(skipped).length > 0 ? skipped : undefined,
  };
  console.log(JSON.stringify(summary, null, 2));

  // Only ForgeKit corpus-wide success gates the job. Competitor failures must not block promote.
  if (ranProviders.includes("forgekit")) {
    const forgekitRate = providers.forgekit?.aggregate?.successRate ?? 0;
    if (forgekitRate < 0.5) {
      console.error(`Corpus-wide success rate ${forgekitRate} below 0.5 threshold`);
      process.exit(1);
    }
  } else if (args.providers.includes("forgekit") && skipped.forgekit) {
    console.error(`ForgeKit skipped (${skipped.forgekit.skipped}); cannot gate success`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
