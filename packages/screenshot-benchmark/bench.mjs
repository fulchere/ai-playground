#!/usr/bin/env node
/**
 * Screenshot API latency benchmark.
 *
 * Usage:
 *   FORGEKIT_API_KEY=... node bench.mjs --url https://example.com [--runs 3]
 *   SCREENSHOTONE_ACCESS_KEY=... node bench.mjs --provider screenshotone --url https://example.com
 *   FORGEKIT_API_KEY=... node bench.mjs --corpus data/benchmark/urls-v1.json [--runs 3] [--output out.json]
 */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const DEFAULT_FORGEKIT_API_URL = "https://useforgekit.dev";
const SCREENSHOTONE_TAKE_URL = "https://api.screenshotone.com/take";

function resolveForgekitConfig(options = {}) {
  return {
    apiUrl: options.apiUrl ?? process.env.FORGEKIT_API_URL ?? DEFAULT_FORGEKIT_API_URL,
    apiKey: options.apiKey ?? process.env.FORGEKIT_API_KEY,
    width: options.width ?? 1280,
  };
}

function resolveScreenshotoneConfig(options = {}) {
  return {
    apiKey: options.apiKey ?? process.env.SCREENSHOTONE_ACCESS_KEY,
    width: options.width ?? 1280,
    height: options.height ?? 720,
    format: options.format ?? "png",
  };
}

async function pollJob(jobId, config) {
  const start = performance.now();
  for (let i = 0; i < 60; i++) {
    const res = await fetch(`${config.apiUrl}/api/v1/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${config.apiKey}` },
    });
    const data = await res.json();
    if (data.status === "completed") {
      return { ms: Math.round(performance.now() - start), resultUrl: data.resultUrl };
    }
    if (data.status === "failed") throw new Error("job failed");
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("poll timeout");
}

export async function runForgekitOnce(url, options = {}) {
  const config = resolveForgekitConfig(options);
  if (!config.apiKey) {
    return { url, ok: false, error: "FORGEKIT_API_KEY not set" };
  }

  try {
    const t0 = performance.now();
    const create = await fetch(`${config.apiUrl}/api/v1/screenshot`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url, width: config.width }),
    });
    const createMs = Math.round(performance.now() - t0);
    if (!create.ok) {
      return {
        url,
        ok: false,
        error: `create failed: ${create.status} ${await create.text()}`,
      };
    }
    const { jobId } = await create.json();
    const poll = await pollJob(jobId, config);
    return {
      url,
      ok: true,
      jobId,
      createMs,
      totalMs: createMs + poll.ms,
      pollMs: poll.ms,
      resultUrl: poll.resultUrl,
    };
  } catch (err) {
    return {
      url,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function runScreenshotoneOnce(url, options = {}) {
  const config = resolveScreenshotoneConfig(options);
  if (!config.apiKey) {
    return { url, ok: false, error: "SCREENSHOTONE_ACCESS_KEY not set" };
  }

  try {
    const t0 = performance.now();
    const res = await fetch(SCREENSHOTONE_TAKE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Key": config.apiKey,
      },
      body: JSON.stringify({
        url,
        viewport_width: config.width,
        viewport_height: config.height,
        format: config.format,
        block_cookie_banners: true,
      }),
    });
    // Consume body so totalMs includes full image download (time-to-usable screenshot).
    await res.arrayBuffer();
    const totalMs = Math.round(performance.now() - t0);
    if (!res.ok) {
      return {
        url,
        ok: false,
        error: `screenshotone failed: ${res.status}`,
      };
    }
    return {
      url,
      ok: true,
      createMs: totalMs,
      totalMs,
    };
  } catch (err) {
    return {
      url,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * @param {string} url
 * @param {{ provider?: string, apiKey?: string, apiUrl?: string, width?: number, height?: number, format?: string }} [options]
 */
export async function runOnce(url, options = {}) {
  const provider = options.provider ?? "forgekit";
  if (provider === "screenshotone") {
    return runScreenshotoneOnce(url, options);
  }
  if (provider === "forgekit") {
    return runForgekitOnce(url, options);
  }
  return { url, ok: false, error: `Unknown provider: ${provider}` };
}

function parseArgs(argv) {
  const out = {
    url: "https://example.com",
    runs: 1,
    output: null,
    corpus: null,
    provider: "forgekit",
  };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--url") out.url = argv[++i];
    else if (argv[i] === "--runs") out.runs = Number(argv[++i]);
    else if (argv[i] === "--output") out.output = argv[++i];
    else if (argv[i] === "--corpus") out.corpus = argv[++i];
    else if (argv[i] === "--provider") out.provider = argv[++i];
  }
  return out;
}

function requiredEnvForProvider(provider) {
  if (provider === "screenshotone") return "SCREENSHOTONE_ACCESS_KEY";
  return "FORGEKIT_API_KEY";
}

async function runCorpus(corpusPath, runs, outputPath, provider) {
  const corpus = JSON.parse(readFileSync(corpusPath, "utf8"));
  const runsPerUrl = runs ?? corpus.defaults?.runsPerUrl ?? 1;
  const results = [];

  for (const entry of corpus.urls) {
    const urlRuns = [];
    for (let i = 0; i < runsPerUrl; i++) {
      const result = await runOnce(entry.url, { provider });
      urlRuns.push(result);
      if (result.ok) {
        console.log(`${entry.id} run ${i + 1}: ${result.totalMs}ms total`);
      } else {
        console.error(`${entry.id} run ${i + 1} failed: ${result.error}`);
      }
    }
    results.push({ id: entry.id, url: entry.url, runs: urlRuns });
  }

  const summary = {
    provider,
    corpus: corpusPath,
    runsPerUrl,
    measuredAt: new Date().toISOString(),
    results,
  };

  console.log(JSON.stringify(summary, null, 2));
  if (outputPath) writeFileSync(outputPath, JSON.stringify(summary, null, 2));
}

async function main() {
  const args = parseArgs(process.argv);
  const provider = args.provider;

  if (args.corpus) {
    await runCorpus(args.corpus, args.runs, args.output, provider);
    return;
  }

  const envName = requiredEnvForProvider(provider);
  if (!process.env[envName]) {
    console.error(`Set ${envName}`);
    process.exit(1);
  }

  const results = [];
  for (let i = 0; i < args.runs; i++) {
    const result = await runOnce(args.url, { provider });
    results.push(result);
    if (result.ok) {
      console.log(`run ${i + 1}: ${result.totalMs}ms total`);
    } else {
      console.error(`run ${i + 1} failed: ${result.error}`);
    }
  }

  const okResults = results.filter((r) => r.ok);
  const summary = {
    provider,
    url: args.url,
    runs: args.runs,
    success: okResults.length,
    avgTotalMs: okResults.length
      ? Math.round(okResults.reduce((s, r) => s + r.totalMs, 0) / okResults.length)
      : null,
    results,
    measuredAt: new Date().toISOString(),
  };

  console.log(JSON.stringify(summary, null, 2));
  if (args.output) writeFileSync(args.output, JSON.stringify(summary, null, 2));

  if (okResults.length === 0) process.exit(1);
}

const isMain =
  process.argv[1] &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isMain) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
