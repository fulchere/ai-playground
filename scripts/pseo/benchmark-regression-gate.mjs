#!/usr/bin/env node
/**
 * Benchmark regression gate — blocks promote on >threshold P95 regression.
 *
 * Usage:
 *   npm run pseo:benchmark-gate -- --run data/benchmark/runs/2026-W36.json
 *   npm run pseo:benchmark-gate -- --promote-preview promote-preview.json
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compareWeekLabels, weekFromFilename } from "./benchmark-stats.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");
const FORGEKIT_LATEST_PATH = resolve(ROOT, "data/benchmark/forgekit-latest.json");

function parseArgs(argv) {
  const out = { run: null, promotePreview: null, threshold: 0.15, runsDir: "data/benchmark/runs" };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--run") out.run = argv[++i];
    else if (argv[i] === "--promote-preview") out.promotePreview = argv[++i];
    else if (argv[i] === "--threshold") out.threshold = Number(argv[++i]);
    else if (argv[i] === "--runs-dir") out.runsDir = argv[++i];
  }
  return out;
}

function findPreviousRunFile(currentRunPath) {
  const dir = dirname(resolve(ROOT, currentRunPath));
  const currentWeek = weekFromFilename(currentRunPath);
  if (!currentWeek) return null;

  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => weekFromFilename(f))
    .filter(Boolean)
    .filter((w) => compareWeekLabels(w, currentWeek) < 0)
    .sort(compareWeekLabels);

  if (files.length === 0) return null;
  const prevWeek = files[files.length - 1];
  return resolve(dir, `${prevWeek}.json`);
}

function checkRegression(currentP95, previousP95, threshold) {
  if (previousP95 == null || currentP95 == null) {
    return { ok: true, skipped: "missing_p95" };
  }
  if (previousP95 <= 0) {
    return { ok: true, skipped: "invalid_baseline" };
  }
  const delta = (currentP95 - previousP95) / previousP95;
  if (delta > threshold) {
    return {
      ok: false,
      currentP95,
      previousP95,
      delta,
      threshold,
      message: `P95 regression ${(delta * 100).toFixed(1)}% exceeds ${(threshold * 100).toFixed(0)}% threshold`,
    };
  }
  return { ok: true, currentP95, previousP95, delta, threshold };
}

function evaluateWeeklyRegression(current, previous, threshold) {
  const currentUrlCount = current.corpus?.urlCount;
  const previousUrlCount = previous.corpus?.urlCount;
  if (
    currentUrlCount != null &&
    previousUrlCount != null &&
    currentUrlCount !== previousUrlCount
  ) {
    return {
      ok: true,
      skipped: "corpus_changed",
      currentUrlCount,
      previousUrlCount,
    };
  }

  const currentP95 = current.providers?.forgekit?.aggregate?.p95Ms;
  const previousP95 = previous.providers?.forgekit?.aggregate?.p95Ms;
  return checkRegression(currentP95, previousP95, threshold);
}

function main() {
  const args = parseArgs(process.argv);

  if (args.promotePreview) {
    const preview = JSON.parse(readFileSync(resolve(ROOT, args.promotePreview), "utf8"));
    if (!existsSync(FORGEKIT_LATEST_PATH)) {
      console.log(JSON.stringify({ ok: true, skipped: "no_prior_promote" }, null, 2));
      return;
    }
    const previous = JSON.parse(readFileSync(FORGEKIT_LATEST_PATH, "utf8"));
    const result = checkRegression(
      preview.forgekit?.p95Ms,
      previous.p95Ms,
      args.threshold,
    );
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exit(1);
    return;
  }

  if (!args.run) {
    console.error("Usage: --run <path> | --promote-preview <path> [--threshold 0.15]");
    process.exit(1);
  }

  const currentPath = resolve(ROOT, args.run);
  const current = JSON.parse(readFileSync(currentPath, "utf8"));

  const previousPath = findPreviousRunFile(args.run);
  if (!previousPath || !existsSync(previousPath)) {
    console.log(JSON.stringify({ ok: true, skipped: "insufficient_history" }, null, 2));
    return;
  }

  const previous = JSON.parse(readFileSync(previousPath, "utf8"));
  const result = evaluateWeeklyRegression(current, previous, args.threshold);
  console.log(JSON.stringify({ ...result, previousRun: previousPath }, null, 2));
  if (!result.ok) process.exit(1);
}

const isMain =
  process.argv[1] &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);

if (isMain) {
  main();
}

export { checkRegression, evaluateWeeklyRegression };
