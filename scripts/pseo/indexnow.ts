#!/usr/bin/env node
/** IndexNow ping for deploy hubs. Set INDEXNOW_KEY env var. */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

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
  const { pingDeployIndexNow } = await import("../../src/lib/pseo/indexnow-deploy");

  const result = await pingDeployIndexNow();

  if (result.skipped) {
    console.log(`IndexNow: skipped (${result.skipped})`);
    process.exit(0);
  }

  console.log(
    `IndexNow: ${result.status} - pinged ${result.urlCount} URLs` +
      (result.attempts && result.attempts > 1 ? ` (${result.attempts} attempts)` : ""),
  );

  if (!result.ok) {
    console.error(result.error ?? "IndexNow ping failed");
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
