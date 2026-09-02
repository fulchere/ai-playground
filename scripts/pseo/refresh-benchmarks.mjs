#!/usr/bin/env node
/** Benchmark corpus maintenance — NO jitter. Use promote-benchmarks.mjs for CI data. */
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const path = join(__dirname, "../../data/pseo/competitors.json");
const competitors = JSON.parse(readFileSync(path, "utf8"));

let touched = 0;
for (const c of competitors) {
  if (!c.benchmarkSnapshot?.measuredAt) {
    c.benchmarkSnapshot = { status: "pending", provider: c.slug };
    if (c.featureMatrix?.api_response_ms != null) {
      delete c.featureMatrix.api_response_ms;
      touched++;
    }
  }
}

writeFileSync(path, `${JSON.stringify(competitors, null, 2)}\n`);
console.log(`Benchmark guard: ${touched} competitors marked pending (no jitter applied)`);
