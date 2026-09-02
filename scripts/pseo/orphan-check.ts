#!/usr/bin/env npx tsx
/** CI orphan check using production link graph (buildIncomingLinkMap). */
process.env.PSEO_CLI = "1";
import { getAllPublishedSlugs } from "../../src/lib/pseo/data";
import { buildIncomingLinkMap } from "../../src/lib/pseo/links";
import { COMMERCIAL_TEMPLATES, MID_INTENT_TEMPLATES } from "../../src/lib/pseo/template-priority";

const T0 = new Set([...COMMERCIAL_TEMPLATES, ...MID_INTENT_TEMPLATES, "workflow"]);
const MIN_INBOUND_T0 = 3;
const MAX_ORPHAN_RATE = 0.05;

async function main() {
  const map = await buildIncomingLinkMap();
  const t0Spokes = getAllPublishedSlugs().filter((e) =>
    T0.has(e.template as (typeof COMMERCIAL_TEMPLATES)[number] | (typeof MID_INTENT_TEMPLATES)[number] | "workflow"),
  );

  const t0Weak = t0Spokes.filter((s) => (map.get(s.path) ?? 0) < MIN_INBOUND_T0);
  const nonFrozenPaths = getAllPublishedSlugs().filter((e) => e.template !== "screenshot" && e.template !== "qr");
  const sitewideWeak = nonFrozenPaths.filter((e) => (map.get(e.path) ?? 0) < MIN_INBOUND_T0);
  const orphanRate = sitewideWeak.length / nonFrozenPaths.length;

  if (t0Weak.length > 0) {
    console.error(`Orphan check FAILED: ${t0Weak.length} T0 spokes with <${MIN_INBOUND_T0} inbound links`);
    t0Weak.slice(0, 20).forEach((s) => console.error(`  ${s.path} (${s.template}): ${map.get(s.path) ?? 0}`));
    process.exit(1);
  }

  if (orphanRate > MAX_ORPHAN_RATE) {
    console.error(
      `Orphan check FAILED: ${sitewideWeak.length}/${nonFrozenPaths.length} non-frozen pages (${(orphanRate * 100).toFixed(1)}%) below ${MIN_INBOUND_T0} inbound (max ${MAX_ORPHAN_RATE * 100}%)`,
    );
    sitewideWeak.slice(0, 20).forEach((e) => console.error(`  ${e.path}: ${map.get(e.path) ?? 0}`));
    process.exit(1);
  }

  console.log(
    `Orphan check PASSED: ${t0Spokes.length} T0 spokes ≥${MIN_INBOUND_T0} inbound; sitewide orphan rate ${(orphanRate * 100).toFixed(1)}%`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
