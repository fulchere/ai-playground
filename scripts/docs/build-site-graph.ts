#!/usr/bin/env npx tsx
import { buildSiteGraph, writeSiteGraph } from "../../src/lib/site-graph/build-graph";

const args = process.argv.slice(2);
const check = args.includes("--check");
const statsOnly = args.includes("--stats");

const graph = buildSiteGraph(process.cwd());
const outPath = writeSiteGraph(process.cwd(), graph);

if (statsOnly) {
  console.log(JSON.stringify(graph.stats, null, 2));
  process.exit(graph.stats.errors.length > 0 ? 1 : 0);
}

console.log(`Wrote ${outPath}`);
console.log(`Nodes: ${graph.stats.nodeCount}, Edges: ${graph.stats.edgeCount}`);

if (graph.stats.warnings.length) {
  console.log(`Warnings (${graph.stats.warnings.length}):`);
  for (const w of graph.stats.warnings.slice(0, 15)) console.log(`  - ${w}`);
}

if (graph.stats.errors.length) {
  console.error(`Errors (${graph.stats.errors.length}):`);
  for (const e of graph.stats.errors) console.error(`  - ${e}`);
}

if (check && graph.stats.errors.length > 0) process.exit(1);
