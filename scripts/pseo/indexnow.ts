#!/usr/bin/env node
/** IndexNow ping on deploy. Set INDEXNOW_KEY env var. */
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
