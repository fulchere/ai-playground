#!/usr/bin/env npx tsx
/** Run publish worker until no due pages remain (or max runs). */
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

const maxRuns = Number(process.argv.find((a) => a.startsWith("--max="))?.slice(6) ?? 50);

async function main() {
  let totalPublished = 0;
  let runs = 0;

  while (runs < maxRuns) {
    runs++;
    const result = await runPublishWorker({ workerId: "manual-batch-run" });
    const n = result.published.length;
    totalPublished += n;

    console.log(
      JSON.stringify({
        run: runs,
        publishedThisRun: n,
        totalPublished,
        cadence: result.cadence.reason,
        indexNow: result.indexNow,
      }),
    );

    if (result.cadence.paused || n === 0) break;
  }

  console.log(JSON.stringify({ done: true, runs, totalPublished }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
