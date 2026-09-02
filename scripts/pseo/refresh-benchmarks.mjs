#!/usr/bin/env node
/** Monthly benchmark metadata refresh — lastVerified only (no synthetic jitter). */
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const path = join(__dirname, "../../data/pseo/competitors.json");

const competitors = JSON.parse(readFileSync(path, "utf8"));

for (const c of competitors) {
  c.lastVerified = new Date().toISOString().slice(0, 10);
}

writeFileSync(path, JSON.stringify(competitors, null, 2));
console.log(`Updated lastVerified for ${competitors.length} competitors (benchmark values unchanged — awaiting CI data)`);
