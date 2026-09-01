#!/usr/bin/env node
/**
 * Daily CrUX origin + canary URL check.
 * Usage: npm run ops:crux-monitor
 */
const ORIGIN = process.env.CRUX_ORIGIN ?? "https://useforgekit.dev";
const CANARIES = [
  ORIGIN,
  `${ORIGIN}/tools/screenshot`,
  `${ORIGIN}/screenshots/github-com`,
  `${ORIGIN}/tools/pdf`,
  `${ORIGIN}/tools/qr`,
];

async function fetchCruxRecord(url) {
  const apiKey = process.env.CRUX_API_KEY?.trim();
  const endpoint = apiKey
    ? `https://chromeuxreport.googleapis.com/v1/records:queryRecord?key=${apiKey}`
    : "https://chromeuxreport.googleapis.com/v1/records:queryRecord";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      origin: url.startsWith("http") ? undefined : undefined,
      url: url.startsWith("http") ? url : undefined,
      formFactor: "PHONE",
      metrics: ["largest_contentful_paint", "interaction_to_next_paint", "cumulative_layout_shift"],
    }),
  });

  const json = await res.json();
  if (!res.ok) {
    return { url, ok: false, error: json.error?.message ?? res.statusText };
  }

  const metrics = json.record?.metrics ?? {};
  return {
    url,
    ok: true,
    collectionPeriod: json.record?.collectionPeriod,
    lcpP75Ms: metrics.largest_contentful_paint?.percentiles?.p75,
    inpP75Ms: metrics.interaction_to_next_paint?.percentiles?.p75,
    clsP75: metrics.cumulative_layout_shift?.percentiles?.p75,
  };
}

async function main() {
  const results = [];
  for (const url of CANARIES) {
    results.push(await fetchCruxRecord(url));
  }

  const report = {
    ok: results.some((r) => r.ok),
    generatedAt: new Date().toISOString(),
    origin: ORIGIN,
    results,
  };

  console.log(JSON.stringify(report, null, 2));

  const failures = results.filter((r) => !r.ok);
  if (failures.length === results.length) {
    console.error("All CrUX queries failed (field data may be unavailable for canaries)");
    process.exit(0);
  }
}

main();
