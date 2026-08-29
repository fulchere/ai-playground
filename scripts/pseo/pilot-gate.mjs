#!/usr/bin/env node
/** Pilot gate - reads GSC report when configured */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { execSync } from "child_process";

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

let gsc = null;
if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
  try {
    const out = execSync("npx tsx scripts/pseo/gsc-monitor.ts", {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    gsc = JSON.parse(out);
  } catch {
    gsc = null;
  }
}

const gate = gsc?.pilotGate ?? {
  indexation: { target: 0.7, current: null, passed: null },
  ctrInformational: { target: 0.015, current: null, passed: null },
  ctrCommercial: { target: 0.025, current: null, passed: null },
};

console.log(
  JSON.stringify(
    {
      pilotGate: {
        durationWeeks: 4,
        indexationRate: gate.indexation,
        ctrInformational: gate.ctrInformational,
        ctrCommercial: gate.ctrCommercial,
        avgEngagementSeconds: { target: 45, current: null, passed: null },
      },
      gscConfigured: Boolean(gsc?.configured),
      action:
        "Monitor weekly in GSC + GA4. Pause scaling if indexation < 70% after week 4.",
      dashboard: "/dashboard/pseo",
    },
    null,
    2,
  ),
);
