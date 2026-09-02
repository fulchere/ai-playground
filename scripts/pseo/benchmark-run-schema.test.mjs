#!/usr/bin/env node
/**
 * Validates benchmark run artifact schema (no live API required).
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");

const FIXTURE = {
  schemaVersion: 1,
  week: "2026-W36",
  measuredAt: "2026-09-02T12:00:00.000Z",
  corpus: { version: "v1", path: "data/benchmark/urls-v1.json", urlCount: 3 },
  config: { runsPerUrl: 3, providers: ["forgekit"] },
  providers: {
    forgekit: {
      urls: [
        {
          id: "static-example",
          url: "https://example.com",
          runs: [{ totalMs: 2100, ok: true }],
          p50Ms: 2100,
          p95Ms: 2100,
          successRate: 1.0,
          attempted: 1,
          succeeded: 1,
        },
      ],
      aggregate: { p50Ms: 2100, p95Ms: 2300, successRate: 1.0 },
    },
  },
};

function validateRunArtifact(run) {
  assert.equal(run.schemaVersion, 1, "schemaVersion must be 1");
  assert.ok(run.week, "week required");
  assert.ok(run.measuredAt, "measuredAt required");
  assert.ok(run.corpus?.urlCount > 0, "corpus.urlCount required");
  assert.ok(run.config?.runsPerUrl > 0, "config.runsPerUrl required");
  assert.ok(Array.isArray(run.config?.providers), "config.providers required");

  for (const provider of run.config.providers) {
    const data = run.providers?.[provider];
    assert.ok(data, `providers.${provider} missing`);
    assert.ok(data.aggregate, `providers.${provider}.aggregate missing`);
    assert.ok(
      typeof data.aggregate.p50Ms === "number",
      `providers.${provider}.aggregate.p50Ms must be number`,
    );
    assert.ok(
      typeof data.aggregate.p95Ms === "number",
      `providers.${provider}.aggregate.p95Ms must be number`,
    );
    assert.ok(
      typeof data.aggregate.successRate === "number",
      `providers.${provider}.aggregate.successRate must be number`,
    );
    assert.ok(Array.isArray(data.urls), `providers.${provider}.urls must be array`);
    for (const url of data.urls) {
      assert.ok(url.id, "url.id required");
      assert.ok(url.url, "url.url required");
      assert.ok(Array.isArray(url.runs), "url.runs required");
    }
  }
}

function validateCorpus(corpus) {
  assert.equal(corpus.version, "v1", "corpus version must be v1");
  assert.ok(corpus.urls?.length > 0, "corpus urls required");
  assert.ok(corpus.defaults?.runsPerUrl > 0, "defaults.runsPerUrl required");
  for (const entry of corpus.urls) {
    assert.ok(entry.id, "url id required");
    assert.ok(entry.url, "url required");
  }
}

validateRunArtifact(FIXTURE);
validateCorpus(JSON.parse(readFileSync(resolve(ROOT, "data/benchmark/urls-v1.json"), "utf8")));

console.log("benchmark-run-schema: OK");
