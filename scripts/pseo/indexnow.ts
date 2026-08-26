#!/usr/bin/env node
/** IndexNow ping on deploy. Set INDEXNOW_KEY env var. */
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

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
const KEY = process.env.INDEXNOW_KEY;

async function main() {
  if (!KEY) {
    console.log("INDEXNOW_KEY not set — skipping IndexNow ping");
    process.exit(0);
  }

  const urls = [
    `${BASE}/`,
    `${BASE}/screenshots`,
    `${BASE}/comparisons`,
    `${BASE}/pdf`,
    `${BASE}/qr-codes`,
  ];

  const body = {
    host: new URL(BASE).host,
    key: KEY,
    keyLocation: `${BASE}/${KEY}.txt`,
    urlList: urls,
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  console.log(`IndexNow: ${res.status} — pinged ${urls.length} URLs`);
  process.exit(res.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
