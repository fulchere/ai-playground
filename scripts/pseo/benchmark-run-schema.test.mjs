#!/usr/bin/env node
/**
 * Validates benchmark run artifact schema (no live API required).
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateCorpus, validateRunArtifact } from "./benchmark-validate.mjs";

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

validateRunArtifact(FIXTURE);
validateCorpus(JSON.parse(readFileSync(resolve(ROOT, "data/benchmark/urls-v1.json"), "utf8")));

const committed = resolve(ROOT, "data/benchmark/runs/2026-W36.json");
if (existsSync(committed)) {
  validateRunArtifact(JSON.parse(readFileSync(committed, "utf8")));
}

console.log("benchmark-run-schema: OK");
