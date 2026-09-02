#!/usr/bin/env node
/**
 * Weekly GSC regression gate — validates live CLI report and optional prod cron parity.
 * Usage: npm run pseo:gsc-regression
 *        npm run pseo:gsc-regression -- --require-live
 */
import { execSync } from "child_process";
import { readFileSync, existsSync, writeFileSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "../..");
const ENV_LOCAL = resolve(ROOT, ".env.local");

function loadEnvLocal() {
  if (!existsSync(ENV_LOCAL)) return;
  for (const line of readFileSync(ENV_LOCAL, "utf8").split("\n")) {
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
const requireLive = process.argv.includes("--require-live");
const INDEX_RATE_TOLERANCE = 0.02;
const MIN_PUBLISHED = 100;
const PROD_URL = process.env.CRON_TEST_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://useforgekit.dev";

function fail(message, report) {
  const out = { ok: false, error: message, ...report };
  console.log(JSON.stringify(out, null, 2));
  writeArtifact(out);
  process.exit(1);
}

function writeArtifact(payload) {
  const date = new Date().toISOString().slice(0, 10);
  const path = `/tmp/gsc-regression-${date}.json`;
  writeFileSync(path, JSON.stringify(payload, null, 2));
}

function validateCliReport(report) {
  const errors = [];
  if (!report || report.configured === false) {
    errors.push("GSC not configured or report missing");
    return errors;
  }
  if (report.totals?.indexRate === undefined) errors.push("missing totals.indexRate");
  if (typeof report.totals?.published !== "number") errors.push("missing totals.published");
  if (!Array.isArray(report.segments)) errors.push("missing segments[]");
  if (!report.pilotGate?.indexation) errors.push("missing pilotGate.indexation");
  if (report.totals?.published < MIN_PUBLISHED) {
    errors.push(`totals.published ${report.totals.published} below sanity floor ${MIN_PUBLISHED}`);
  }
  return errors;
}

async function fetchProdCronReport() {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return { skipped: "cron_secret_missing" };

  const url = `${PROD_URL.replace(/\/$/, "")}/api/cron/pseo-gsc`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const body = await res.json();
  if (!res.ok) {
    return { skipped: "cron_fetch_failed", status: res.status, body };
  }
  if (body.skipped === "gsc_not_configured") {
    return { skipped: "gsc_not_configured" };
  }
  if (!body.ok || !body.report) {
    return { skipped: "cron_invalid_response", body };
  }
  return { ok: true, report: body.report };
}

function compareIndexRates(cliRate, cronRate) {
  if (cliRate === null || cronRate === null) {
    return { withinTolerance: true, note: "null index rate — skip comparison" };
  }
  const delta = Math.abs(cliRate - cronRate);
  return {
    withinTolerance: delta <= INDEX_RATE_TOLERANCE,
    cliRate,
    cronRate,
    deltaPp: Math.round(delta * 1000) / 10,
    tolerancePp: INDEX_RATE_TOLERANCE * 100,
  };
}

async function main() {
  const gscConfigured = Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim());

  if (requireLive && !gscConfigured) {
    fail("GOOGLE_SERVICE_ACCOUNT_JSON required in --require-live mode");
  }

  if (!gscConfigured) {
    const out = {
      ok: true,
      skipped: true,
      note: "Set GOOGLE_SERVICE_ACCOUNT_JSON to run live GSC regression",
    };
    console.log(JSON.stringify(out, null, 2));
    writeArtifact(out);
    return;
  }

  let cliReport;
  try {
    const gscEnv = { ...process.env };
    const gscRaw = gscEnv.GOOGLE_SERVICE_ACCOUNT_JSON?.trim() ?? "";
    if (gscRaw && !gscRaw.startsWith("{")) {
      gscEnv.NODE_ENV = "development";
    }
    const stdout = execSync("npx tsx scripts/pseo/gsc-monitor.ts --ci", {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
      env: gscEnv,
    });
    cliReport = JSON.parse(stdout);
  } catch (err) {
    const stderr = err.stderr?.toString?.() ?? "";
    fail(`gsc-monitor --ci failed: ${err.message}${stderr ? `\n${stderr}` : ""}`);
  }

  const validationErrors = validateCliReport(cliReport);
  if (validationErrors.length > 0) {
    fail(validationErrors.join("; "), { cliReport });
  }

  const warnings = [];
  if (cliReport.pilotGate?.indexation?.passed === false) {
    warnings.push("pilot_gate_indexation_below_target");
  }
  if (cliReport.pilotGate?.ctrInformational?.passed === false) {
    warnings.push("ctr_informational_below_target");
  }
  if (cliReport.pilotGate?.ctrCommercial?.passed === false) {
    warnings.push("ctr_commercial_below_target");
  }

  const cronResult = await fetchProdCronReport();
  let cronCrossCheck = cronResult;

  if (cronResult.ok) {
    const comparison = compareIndexRates(
      cliReport.totals.indexRate,
      cronResult.report.totals.indexRate,
    );
    cronCrossCheck = { ...cronResult, comparison };
    if (!comparison.withinTolerance) {
      fail(
        `CLI vs prod cron indexRate diverged by ${comparison.deltaPp}pp (max ${comparison.tolerancePp}pp)`,
        { cliReport, cronCrossCheck },
      );
    }
  }

  const out = {
    ok: true,
    cliOk: true,
    generatedAt: new Date().toISOString(),
    cli: {
      indexRate: cliReport.totals.indexRate,
      published: cliReport.totals.published,
      pagesInSearch: cliReport.totals.pagesInSearch,
      statsSource: cliReport.statsSource,
    },
    pilotGate: cliReport.pilotGate,
    warnings,
    cronCrossCheck,
  };

  console.log(JSON.stringify(out, null, 2));
  writeArtifact(out);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
