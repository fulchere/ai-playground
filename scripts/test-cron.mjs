#!/usr/bin/env node
/**
 * Call a cron route with CRON_SECRET from .env.local.
 * Usage: npm run cron:test -- pseo-gsc
 *        npm run cron:test -- email
 *        npm run cron:test -- pseo-gsc --prod
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "..");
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

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const prod = process.argv.includes("--prod");
const route = args[0] ?? "pseo-gsc";

const secret = process.env.CRON_SECRET?.trim();
if (!secret) {
  console.error("CRON_SECRET not set in .env.local");
  process.exit(1);
}

const base =
  process.env.CRON_TEST_URL?.trim() ||
  (prod
    ? (process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev")
    : "http://localhost:3000");

const url = `${base.replace(/\/$/, "")}/api/cron/${route}`;

const res = await fetch(url, {
  headers: { Authorization: `Bearer ${secret}` },
});

const text = await res.text();
let body;
try {
  body = JSON.parse(text);
} catch {
  body = text;
}

console.log(JSON.stringify(body, null, 2));
console.error(`\n${res.status} ${res.statusText} ← ${url}`);

if (!res.ok) process.exit(1);
