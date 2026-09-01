#!/usr/bin/env node
/**
 * CI gate: seeded display.webp URLs in shot-assets must stay under byte budget.
 * Skips when no CDN assets are registered yet.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const MAX_DISPLAY_BYTES = 120 * 1024;
const SHOT_ASSETS_PATH = resolve(
  process.cwd(),
  "src/lib/pseo/shot-assets.ts",
);

function extractDisplayUrls(source) {
  const urls = [];
  const re = /displayUrl:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(source)) !== null) {
    urls.push(m[1]);
  }
  return urls;
}

async function main() {
  const source = readFileSync(SHOT_ASSETS_PATH, "utf8");
  const urls = extractDisplayUrls(source);

  if (urls.length === 0) {
    console.log("shot-byte-budget: no seeded CDN assets — skip");
    process.exit(0);
  }

  const failures = [];
  for (const url of urls) {
    if (!url.startsWith("https://")) continue;
    try {
      const res = await fetch(url, { method: "HEAD" });
      const len = Number(res.headers.get("content-length") ?? 0);
      if (len > MAX_DISPLAY_BYTES) {
        failures.push({ url, bytes: len, max: MAX_DISPLAY_BYTES });
      }
    } catch (err) {
      failures.push({
        url,
        error: err instanceof Error ? err.message : "fetch failed",
      });
    }
  }

  if (failures.length > 0) {
    console.error("shot-byte-budget: failures", JSON.stringify(failures, null, 2));
    process.exit(1);
  }

  console.log(`shot-byte-budget: ok (${urls.length} assets checked)`);
}

main();
