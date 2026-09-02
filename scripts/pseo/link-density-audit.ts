#!/usr/bin/env npx tsx
/** T0 spoke inbound link density report for indexation ops. */
process.env.PSEO_CLI = "1";
import { getAllPublishedSlugs } from "../../src/lib/pseo/data";
import { buildIncomingLinkMap } from "../../src/lib/pseo/links";
import { COMMERCIAL_TEMPLATES, MID_INTENT_TEMPLATES } from "../../src/lib/pseo/template-priority";

const T0 = new Set([...COMMERCIAL_TEMPLATES, ...MID_INTENT_TEMPLATES, "workflow"]);

async function main() {
  const map = await buildIncomingLinkMap();
  const spokes = getAllPublishedSlugs().filter((e) => T0.has(e.template as (typeof COMMERCIAL_TEMPLATES)[number] | (typeof MID_INTENT_TEMPLATES)[number] | "workflow"));
  const rows = spokes.map((s) => ({
    path: s.path,
    template: s.template,
    inbound: map.get(s.path) ?? 0,
  }));
  rows.sort((a, b) => a.inbound - b.inbound);

  const byTemplate: Record<string, { count: number; sum: number; min: number }> = {};
  for (const r of rows) {
    const t = byTemplate[r.template] ?? { count: 0, sum: 0, min: Infinity };
    t.count++;
    t.sum += r.inbound;
    t.min = Math.min(t.min, r.inbound);
    byTemplate[r.template] = t;
  }

  const report = {
    totalSpokes: rows.length,
    avgInbound: +(rows.reduce((s, r) => s + r.inbound, 0) / rows.length).toFixed(1),
    below3: rows.filter((r) => r.inbound < 3).length,
    below5: rows.filter((r) => r.inbound < 5).length,
    below8: rows.filter((r) => r.inbound < 8).length,
    byTemplate: Object.fromEntries(
      Object.entries(byTemplate).map(([k, v]) => [k, { avg: +(v.sum / v.count).toFixed(1), min: v.min, count: v.count }]),
    ),
    worst15: rows.slice(0, 15),
  };

  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
