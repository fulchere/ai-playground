#!/usr/bin/env node
/**
 * Promote + regression gate tests (no live API).
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { checkRegression, evaluateWeeklyRegression } from "./benchmark-regression-gate.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");

function execCmd(cmd) {
  return execSync(cmd, { cwd: ROOT, encoding: "utf8" });
}

const runPath = resolve(ROOT, "data/benchmark/runs/2026-W36.json");
const runArtifact = JSON.parse(readFileSync(runPath, "utf8"));

assert.equal(runArtifact.providers.forgekit.aggregate.p50Ms, 3001);

const dry = execCmd(
  "node scripts/pseo/promote-benchmarks.mjs --runs-dir data/benchmark/runs --weeks 1 --min-runs 1 --corpus data/benchmark/urls-v1.json --dry-run",
);
assert.match(dry, /"p50Ms": 3001/);
assert.match(dry, /"competitorsPromoted": 0/);

const skip = JSON.parse(
  execCmd("node scripts/pseo/benchmark-regression-gate.mjs --run data/benchmark/runs/2026-W36.json"),
);
assert.equal(skip.skipped, "insufficient_history");

const breach = checkRegression(5000, 3818, 0.15);
assert.equal(breach.ok, false);

const corpusSkip = evaluateWeeklyRegression(
  {
    corpus: { urlCount: 10 },
    providers: { forgekit: { aggregate: { p95Ms: 5000 } } },
  },
  {
    corpus: { urlCount: 3 },
    providers: { forgekit: { aggregate: { p95Ms: 3818 } } },
  },
  0.15,
);
assert.equal(corpusSkip.skipped, "corpus_changed");
assert.equal(corpusSkip.ok, true);

console.log("benchmark-promote: OK");
