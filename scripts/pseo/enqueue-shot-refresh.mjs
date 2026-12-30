#!/usr/bin/env node
/**
 * Re-enqueue stale shot_assets for refresh (T4 maintenance).
 * Usage: npm run pseo:enqueue-shot-refresh -- --days 90
 */
import { loadEnvLocal, getSql, enqueueShotSeed } from "../pg.mjs";

loadEnvLocal();

async function main() {
  const days = Number(process.argv.find((a, i) => process.argv[i - 1] === "--days") ?? "90");
  const sql = getSql();
  try {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const stale = await sql`
      select slug, source_url from shot_assets where captured_at < ${cutoff}
    `;

    let enqueued = 0;
    for (const row of stale) {
      try {
        await enqueueShotSeed(sql, {
          slug: row.slug,
          targetUrl: row.source_url,
          priorityScore: 200,
          tier: "T4",
        });
        enqueued++;
      } catch {
        // skip individual failures
      }
    }

    console.log(JSON.stringify({ ok: true, stale: stale.length, enqueued, days }));
  } finally {
    await sql.end();
  }
}

main();
