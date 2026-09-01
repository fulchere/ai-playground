#!/usr/bin/env node
/**
 * Screenshot API latency benchmark.
 *
 * Usage:
 *   FORGEKIT_API_KEY=... node bench.mjs --url https://example.com [--runs 3]
 */

import { writeFileSync } from "node:fs";

const API_URL = process.env.FORGEKIT_API_URL ?? "https://useforgekit.dev";
const API_KEY = process.env.FORGEKIT_API_KEY;

function parseArgs(argv) {
  const out = { url: "https://example.com", runs: 1, output: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--url") out.url = argv[++i];
    else if (argv[i] === "--runs") out.runs = Number(argv[++i]);
    else if (argv[i] === "--output") out.output = argv[++i];
  }
  return out;
}

async function pollJob(jobId) {
  const start = performance.now();
  for (let i = 0; i < 60; i++) {
    const res = await fetch(`${API_URL}/api/v1/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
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

async function runOnce(url) {
  const t0 = performance.now();
  const create = await fetch(`${API_URL}/api/v1/screenshot`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });
  const createMs = Math.round(performance.now() - t0);
  if (!create.ok) {
    throw new Error(`create failed: ${create.status} ${await create.text()}`);
  }
  const { jobId } = await create.json();
  const poll = await pollJob(jobId);
  return {
    url,
    jobId,
    createMs,
    totalMs: createMs + poll.ms,
    pollMs: poll.ms,
    resultUrl: poll.resultUrl,
  };
}

async function main() {
  const args = parseArgs(process.argv);
  if (!API_KEY) {
    console.error("Set FORGEKIT_API_KEY");
    process.exit(1);
  }

  const results = [];
  for (let i = 0; i < args.runs; i++) {
    try {
      results.push(await runOnce(args.url));
      console.log(`run ${i + 1}: ${results.at(-1).totalMs}ms total`);
    } catch (e) {
      console.error(`run ${i + 1} failed:`, e.message);
    }
  }

  const summary = {
    provider: "forgekit",
    url: args.url,
    runs: args.runs,
    success: results.length,
    avgTotalMs: results.length
      ? Math.round(results.reduce((s, r) => s + r.totalMs, 0) / results.length)
      : null,
    results,
    measuredAt: new Date().toISOString(),
  };

  console.log(JSON.stringify(summary, null, 2));
  if (args.output) writeFileSync(args.output, JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
