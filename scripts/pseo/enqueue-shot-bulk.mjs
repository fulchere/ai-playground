#!/usr/bin/env node
/**
 * Bulk enqueue gated on GSC indexation tier (Phase 5).
 * Usage: npm run pseo:enqueue-shot-bulk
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

function decideTier(indexRate) {
  if (indexRate === null) return { tier: "T0", limit: 30 };
  if (indexRate >= 0.7) return { tier: "T3", limit: null };
  if (indexRate >= 0.5) return { tier: "T2", limit: 350 };
  return { tier: "T0", limit: 30 };
}

async function main() {
  const indexRate = process.env.PSEO_INDEX_RATE
    ? Number(process.env.PSEO_INDEX_RATE)
    : null;
  const { tier, limit } = decideTier(indexRate);

  const targetsPath = resolve(process.cwd(), "data/pseo/screenshot-targets.json");
  const targets = JSON.parse(readFileSync(targetsPath, "utf8"));
  const slugs = limit ? targets.slice(0, limit) : targets;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    console.error("Missing Supabase credentials");
    process.exit(1);
  }

  const supabase = createClient(url, key);
  let enqueued = 0;

  for (const t of slugs) {
    const targetUrl = t.domain.startsWith("http") ? t.domain : `https://${t.domain}`;
    const priority = tier === "T3" ? 50 : tier === "T2" ? 300 : 1000;
    const { error } = await supabase.rpc("pseo_shot_seed_enqueue", {
      p_slug: t.slug,
      p_target_url: targetUrl,
      p_priority_score: priority,
      p_tier: tier,
    });
    if (!error) enqueued++;
  }

  console.log(JSON.stringify({ ok: true, tier, indexRate, enqueued, total: slugs.length }));
}

main();
