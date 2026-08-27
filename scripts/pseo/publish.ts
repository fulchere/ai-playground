#!/usr/bin/env npx tsx
/**
 * Publish due pSEO pages from publish_queue.
 * Usage:
 *   npm run pseo:publish
 *   npm run pseo:publish -- --dry-run
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { runPublishWorker } from "../../src/lib/pseo/publish-worker";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

loadEnvLocal();

const dryRun = process.argv.includes("--dry-run");

async function main() {
  const result = await runPublishWorker({ dryRun, workerId: "cli" });
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
