#!/usr/bin/env node
/**
 * Bulk enqueue gated on GSC indexation tier (Phase 5).
 * Usage: npm run pseo:enqueue-shot-bulk
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnvLocal, getSql, enqueueShotSeed } from "../pg.mjs";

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

  const sql = getSql();
  try {
    let enqueued = 0;

    for (const t of slugs) {
      const targetUrl = t.domain.startsWith("http") ? t.domain : `https://${t.domain}`;
      const priority = tier === "T3" ? 50 : tier === "T2" ? 300 : 1000;
      try {
        await enqueueShotSeed(sql, {
          slug: t.slug,
          targetUrl,
          priorityScore: priority,
          tier,
        });
        enqueued++;
      } catch {
        // skip individual failures
      }
    }

    console.log(JSON.stringify({ ok: true, tier, indexRate, enqueued, total: slugs.length }));
  } finally {
    await sql.end();
  }
}

main();
