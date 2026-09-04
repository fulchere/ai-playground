#!/usr/bin/env node
/**
 * Promote + regression gate tests (no live API).
 */

import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  cpSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { checkRegression, evaluateWeeklyRegression } from "./benchmark-regression-gate.mjs";
import {
  applyScreenshotoneToCompetitors,
  assertOnlyPromotedCompetitorsChanged,
} from "./promote-benchmarks.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");

function execCmd(cmd) {
  return execSync(cmd, { cwd: ROOT, encoding: "utf8" });
}

const runPath = resolve(ROOT, "data/benchmark/runs/2026-W36.json");
const runArtifact = JSON.parse(readFileSync(runPath, "utf8"));

const forgekitP50 = runArtifact.providers.forgekit.aggregate.p50Ms;
assert.equal(typeof forgekitP50, "number");
assert.ok(forgekitP50 > 0);

const hasScreenshotone =
  runArtifact.providers.screenshotone?.aggregate?.sampleRuns > 0;
const expectedCompetitorsPromoted = hasScreenshotone ? 1 : 0;

const dry = execCmd(
  "node scripts/pseo/promote-benchmarks.mjs --runs-dir data/benchmark/runs --weeks 1 --min-runs 1 --corpus data/benchmark/urls-v1.json --dry-run",
);
assert.match(dry, new RegExp(`"p50Ms": ${forgekitP50}`));
assert.match(
  dry,
  new RegExp(`"competitorsPromoted": ${expectedCompetitorsPromoted}`),
);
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

// Unit: applyScreenshotoneToCompetitors only mutates screenshotone
{
  const competitors = JSON.parse(
    readFileSync(resolve(ROOT, "data/pseo/competitors.json"), "utf8"),
  );
  const before = JSON.stringify(competitors);
  const updated = applyScreenshotoneToCompetitors(competitors, {
    corpusVersion: "v1",
    measuredAt: "2026-09-03",
    p50Ms: 2500,
    p95Ms: 3200,
    successRate: 1,
    sampleRuns: 10,
    sampleUrls: 10,
    runIds: ["2026-W36"],
  });
  const so = updated.find((c) => c.slug === "screenshotone");
  assert.equal(so.benchmarkSnapshot.status, "measured");
  assert.equal(so.featureMatrix.api_response_ms, 2500);
  assert.equal(so.lastVerified, "2026-09-03");
  assertOnlyPromotedCompetitorsChanged(before, JSON.stringify(updated), ["screenshotone"]);
}

// Fixture dry-run with screenshotone provider data → competitorsPromoted: 1
{
  const tmp = mkdtempSync(join(tmpdir(), "bench-promote-"));
  try {
    const runsDir = join(tmp, "runs");
    mkdirSync(runsDir);
    const fixture = {
      schemaVersion: 1,
      week: "2026-W37",
      measuredAt: "2026-09-08T12:00:00.000Z",
      corpus: { version: "v1", path: "data/benchmark/urls-v1.json", urlCount: 10 },
      config: { runsPerUrl: 1, providers: ["forgekit", "screenshotone"] },
      providers: {
        forgekit: {
          urls: [
            {
              id: "static-example",
              url: "https://example.com",
              weight: 1,
              runs: [{ totalMs: 3000, ok: true }],
              p50Ms: 3000,
              p95Ms: 3000,
              successRate: 1,
              attempted: 1,
              succeeded: 1,
            },
          ],
          aggregate: {
            p50Ms: 3000,
            p95Ms: 3000,
            successRate: 1,
            sampleRuns: 1,
            sampleUrls: 1,
          },
        },
        screenshotone: {
          urls: [
            {
              id: "static-example",
              url: "https://example.com",
              weight: 1,
              runs: [{ totalMs: 2200, ok: true }],
              p50Ms: 2200,
              p95Ms: 2200,
              successRate: 1,
              attempted: 1,
              succeeded: 1,
            },
          ],
          aggregate: {
            p50Ms: 2200,
            p95Ms: 2200,
            successRate: 1,
            sampleRuns: 1,
            sampleUrls: 1,
          },
        },
      },
    };
    writeFileSync(join(runsDir, "2026-W37.json"), JSON.stringify(fixture, null, 2));

    const competitorsCopy = join(tmp, "competitors.json");
    cpSync(resolve(ROOT, "data/pseo/competitors.json"), competitorsCopy);
    const forgekitOut = join(tmp, "forgekit-latest.json");
    const substDir = join(tmp, "substantiation");
    mkdirSync(substDir);

    const drySo = execCmd(
      `node scripts/pseo/promote-benchmarks.mjs --runs-dir ${runsDir} --weeks 1 --min-runs 1 --corpus data/benchmark/urls-v1.json --dry-run`,
    );
    assert.match(drySo, /"competitorsPromoted": 1/);
    assert.match(drySo, /"p50Ms": 2200/);

    execCmd(
      `node scripts/pseo/promote-benchmarks.mjs --runs-dir ${runsDir} --weeks 1 --min-runs 1 --corpus data/benchmark/urls-v1.json --write --competitors-path ${competitorsCopy} --forgekit-latest-path ${forgekitOut} --substantiation-dir ${substDir}`,
    );

    const after = JSON.parse(readFileSync(competitorsCopy, "utf8"));
    const so = after.find((c) => c.slug === "screenshotone");
    assert.equal(so.benchmarkSnapshot.status, "measured");
    assert.equal(so.featureMatrix.api_response_ms, 2200);
    const puppeteer = after.find((c) => c.slug === "puppeteer");
    assert.equal(puppeteer.benchmarkSnapshot.status, "pending");
    assert.ok(readFileSync(join(substDir, "screenshotone.md"), "utf8").includes("ScreenshotOne"));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

console.log("benchmark-promote: OK");
