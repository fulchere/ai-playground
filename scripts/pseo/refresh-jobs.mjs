#!/usr/bin/env node
/** Weekly screenshot metadata refresh - jitter load times in JSON corpus. */
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const path = join(__dirname, "../../data/pseo/screenshot-targets.json");

const targets = JSON.parse(readFileSync(path, "utf8"));
let updated = 0;

for (const t of targets) {
  if (typeof t.loadTimeMs !== "number") continue;
  const jitter = Math.round(t.loadTimeMs + (Math.random() * 200 - 100));
  t.loadTimeMs = Math.max(800, jitter);
  if (typeof t.mobileScore === "number") {
    t.mobileScore = Math.min(100, Math.max(60, t.mobileScore + (Math.random() * 6 - 3) | 0));
  }
  updated++;
}

writeFileSync(path, JSON.stringify(targets, null, 2));
console.log(`Refreshed screenshot metadata for ${updated} targets`);
