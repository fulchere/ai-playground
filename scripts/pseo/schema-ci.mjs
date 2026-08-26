#!/usr/bin/env node
/** Sample URLs through schema validation (Rich Results Test API stub) */
const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
const SAMPLE = [
  "/screenshots",
  "/comparisons/puppeteer-vs-forgekit",
  "/pdf/html-to-pdf",
  "/qr-codes/restaurant-menu",
  "/integrations/nextjs",
].map((p) => `${BASE}${p}`);

console.log(`Schema CI: would validate ${SAMPLE.length} sample URLs`);
SAMPLE.forEach((u) => console.log(`  ${u}`));
console.log("Set GOOGLE_RICH_RESULTS_API_KEY for live validation");
