import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SiteGraphExplorer } from "@/components/site-graph/SiteGraphExplorer";
import type { SiteGraph } from "@/lib/site-graph/schema";

function loadGraph(): SiteGraph {
  const path = join(process.cwd(), "data/site-graph/graph.json");
  return JSON.parse(readFileSync(path, "utf8")) as SiteGraph;
}

export default function SiteMapPage() {
  const graph = loadGraph();
  const blockedCount = graph.nodes.filter((n) =>
    graph.edges.some(
      (e) =>
        e.target === n.id &&
        e.rel === "gates" &&
        e.source.startsWith("gate:"),
    ),
  ).length;

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Site capability graph</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Interactive 3D map of product capabilities, shipped initiatives, backlog tracks, and
        pSEO segment clusters — compiled from <code className="text-xs">docs/</code>,{" "}
        <code className="text-xs">PRODUCT.md</code>, and code registries. Markdown remains the
        source of truth; run <code className="text-xs">npm run docs:graph</code> to refresh.
      </p>

      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-emerald-300">
          {graph.indexes.byKind.initiative.length} shipped
        </span>
        <span className="rounded-md bg-amber-500/10 px-2 py-1 text-amber-300">
          {graph.indexes.byKind.backlog.length} backlog
        </span>
        <span className="rounded-md bg-sky-500/10 px-2 py-1 text-sky-300">
          {graph.indexes.byKind.capability.length} capabilities
        </span>
        <span className="rounded-md bg-violet-500/10 px-2 py-1 text-violet-300">
          {graph.indexes.byKind.route_cluster.length} pSEO segments
        </span>
        {blockedCount > 0 && (
          <span className="rounded-md bg-rose-500/10 px-2 py-1 text-rose-300">
            {blockedCount} gate-blocked nodes
          </span>
        )}
      </div>

      <div className="mt-8">
        <SiteGraphExplorer graph={graph} />
      </div>
    </>
  );
}
