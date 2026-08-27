#!/usr/bin/env npx tsx
/** GSC-backed prune candidate report (dry-run until pilot gate ≥70%). */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { buildPruneReport } from "../../src/lib/pseo/prune-candidates";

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

async function main() {
  const report = await buildPruneReport(100);
  console.log(
    JSON.stringify(
      {
        action: "prune_sprint",
        dryRun: !report.executeAllowed,
        rules: {
          zeroImpressions: "0 impressions × 90d → delete candidate",
          lowCtr: "CTR < 0.5% with impressions → noindex candidate",
          position40plus: "avg position ≥40 → enrich, do not auto-delete",
        },
        pilotGateIndexRate: report.pilotGateIndexRate,
        candidateCount: report.candidateCount,
        candidates: report.candidates,
        note: report.note,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
