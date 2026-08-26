#!/usr/bin/env node
/** Refresh job definitions — run via cron or Inngest/Trigger.dev */
const JOBS = [
  { name: "screenshot_refresh", schedule: "0 0 * * 0", tag: "screenshot:{slug}" },
  { name: "benchmark_refresh", schedule: "0 0 1 * *", tag: "benchmarks" },
  { name: "pricing_sync", schedule: "0 0 1 * *", tag: "pricing" },
  { name: "sitemap_regen", schedule: "0 * * * *", tag: "sitemap:{segment}" },
];

console.log("ForgeKit pSEO refresh jobs:");
for (const job of JOBS) {
  console.log(`  ${job.name}: ${job.schedule} → cacheTag(${job.tag})`);
}
console.log("\nWire to Inngest/Trigger.dev or Vercel Cron for production.");
