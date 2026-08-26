#!/usr/bin/env node
/**
 * Execute .seed-batches/*.sql via Supabase Management API.
 * Requires SUPABASE_ACCESS_TOKEN (personal access token from supabase.com/dashboard/account/tokens)
 * OR SUPABASE_SERVICE_ROLE_KEY with a postgres function (not available by default).
 *
 * Preferred: add SUPABASE_SERVICE_ROLE_KEY to .env.local and run `npm run pseo:seed`
 */
import { readFileSync, readdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "../..");
const BATCH_DIR = join(__dirname, ".seed-batches");
const PROJECT_REF = "xjzljygymdngcjtpmddt";

function loadEnv() {
  const envPath = join(ROOT, ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim();
  }
}

async function executeSql(query) {
  const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();
  if (!token) {
    throw new Error("Missing SUPABASE_ACCESS_TOKEN");
  }
  const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Query failed (${res.status}): ${text.slice(0, 500)}`);
  }
  return res.json();
}

async function main() {
  loadEnv();
  const start = Number(process.argv[2] ?? 1);
  const files = readdirSync(BATCH_DIR)
    .filter((f) => f.startsWith("batch-") && f.endsWith(".sql"))
    .sort();

  for (let i = 0; i < files.length; i++) {
    const num = i + 1;
    if (num < start) continue;
    const file = files[i];
    const sql = readFileSync(join(BATCH_DIR, file), "utf8");
    process.stdout.write(`[${num}/${files.length}] ${file} ... `);
    await executeSql(sql);
    console.log("ok");
  }
  console.log("Done.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
