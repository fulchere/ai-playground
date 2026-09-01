#!/usr/bin/env node
/**
 * Re-enqueue stale shot_assets for refresh (T4 maintenance).
 * Usage: npm run pseo:enqueue-shot-refresh -- --days 90
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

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
  const days = Number(process.argv.find((a, i) => process.argv[i - 1] === "--days") ?? "90");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    console.error("Missing Supabase credentials");
    process.exit(1);
  }

  const supabase = createClient(url, key);
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { data: stale, error } = await supabase
    .from("shot_assets")
    .select("slug, source_url")
    .lt("captured_at", cutoff);

  if (error) {
    console.error(error.message);
    process.exit(1);
  }

  let enqueued = 0;
  for (const row of stale ?? []) {
    const { error: enqErr } = await supabase.rpc("pseo_shot_seed_enqueue", {
      p_slug: row.slug,
      p_target_url: row.source_url,
      p_priority_score: 200,
      p_tier: "T4",
    });
    if (!enqErr) enqueued++;
  }

  console.log(JSON.stringify({ ok: true, stale: stale?.length ?? 0, enqueued, days }));
}

main();
