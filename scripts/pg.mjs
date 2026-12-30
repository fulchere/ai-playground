#!/usr/bin/env node
/** Shared Postgres access for .mjs ops scripts.
 * Loads .env.local (DATABASE_URL points at the Studio Postgres tunnel
 * on the laptop, or loopback on the Studio) and exposes a `postgres`
 * client plus the pSEO shot-seed enqueue helper. */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";

export function loadEnvLocal() {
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

export function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    console.error("Missing DATABASE_URL (Studio Postgres, via 127.0.0.1:15432 tunnel on the laptop)");
    process.exit(1);
  }
  return postgres(url, { max: 2 });
}

export async function enqueueShotSeed(sql, { slug, targetUrl, priorityScore, tier }) {
  await sql`select pseo_shot_seed_enqueue(${slug}, ${targetUrl}, ${priorityScore}, ${tier})`;
}
