#!/usr/bin/env node
/** Screenshot page data pipeline — capture metadata for a target site */
const slug = process.argv[2];
if (!slug) {
  console.log("Usage: node scripts/pseo/generate-screenshot-page.mjs <slug>");
  process.exit(1);
}

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

async function main() {
  const { readFileSync } = await import("fs");
  const { join, dirname } = await import("path");
  const { fileURLToPath } = await import("url");
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const targets = JSON.parse(readFileSync(join(__dirname, "../../data/pseo/screenshot-targets.json"), "utf8"));
  const target = targets.find((t) => t.slug === slug);
  if (!target) {
    console.error(`Target not found: ${slug}`);
    process.exit(1);
  }

  const start = Date.now();
  try {
    const res = await fetch(`${BASE}/api/v1/screenshot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: `https://${target.domain}`, width: 1280 }),
    });
    const elapsed = Date.now() - start;
    console.log(JSON.stringify({
      slug,
      domain: target.domain,
      captureAttempted: true,
      responseStatus: res.status,
      loadTimeMs: elapsed,
      techStack: target.techStack,
      updatedAt: new Date().toISOString(),
    }, null, 2));
  } catch (e) {
    console.log(JSON.stringify({
      slug,
      domain: target.domain,
      captureAttempted: false,
      error: e.message,
      loadTimeMs: target.loadTimeMs,
      note: "Run with dev server for live capture",
    }, null, 2));
  }
}

main();
