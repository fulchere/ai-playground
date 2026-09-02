"use client";

import Link from "next/link";
import {
  isGateBlocked,
  neighbors,
  useSiteGraphStore,
} from "@/lib/site-graph/store";
import {
  NODE_COLORS,
  NODE_KINDS,
  type NodeKind,
  type SiteGraph,
  type SiteGraphNode,
} from "@/lib/site-graph/schema";

interface SiteGraphPanelProps {
  graph: SiteGraph;
  selectedNode: SiteGraphNode | null;
  pathFromId: string | null;
  pathToId: string | null;
  highlightedPath: string[] | null;
  onFindPath: () => void;
  onClearPath: () => void;
}

const KIND_LABELS: Record<NodeKind, string> = {
  capability: "Capability",
  route_cluster: "pSEO segment",
  playbook: "Playbook",
  initiative: "Shipped",
  backlog: "Backlog",
  ops: "Ops",
  code: "Code",
  gate: "Gate",
};

export function SiteGraphPanel({
  graph,
  selectedNode,
  pathFromId,
  pathToId,
  highlightedPath,
  onFindPath,
  onClearPath,
}: SiteGraphPanelProps) {
  const {
    filters,
    toggleKind,
    toggleTrack,
    setShowGatesOnly,
    setSearchQuery,
    resetFilters,
    setPathEndpoint,
    selectNode,
  } = useSiteGraphStore();

  const tracks = Object.keys(graph.indexes.byTrack).sort();

  return (
    <aside className="space-y-5">
      <section className="rounded-lg border border-border bg-card/40 p-4">
        <h2 className="text-sm font-medium">Filters</h2>
        <input
          type="search"
          placeholder="Search nodes…"
          value={filters.searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="mt-3 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
        <label className="mt-3 flex items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={filters.showGatesOnly}
            onChange={(e) => setShowGatesOnly(e.target.checked)}
          />
          Gate-blocked backlog only
        </label>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {NODE_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => toggleKind(kind)}
              className={`rounded px-2 py-0.5 text-xs transition-colors ${
                filters.kinds.has(kind)
                  ? "bg-foreground/10 text-foreground"
                  : "bg-background text-muted line-through"
              }`}
            >
              <span
                className="mr-1.5 inline-block size-1.5 rounded-full"
                style={{ backgroundColor: NODE_COLORS[kind] }}
                aria-hidden
              />
              {KIND_LABELS[kind]}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tracks.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => toggleTrack(track)}
              className={`rounded px-2 py-0.5 text-xs capitalize ${
                filters.tracks.has(track)
                  ? "bg-foreground/10 text-foreground"
                  : "bg-background text-muted line-through"
              }`}
            >
              {track}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="mt-3 text-xs text-muted hover:text-foreground"
        >
          Reset filters
        </button>
      </section>

      <section className="rounded-lg border border-border bg-card/40 p-4">
        <h2 className="text-sm font-medium">Path analysis</h2>
        <p className="mt-1 text-xs text-muted">
          Select a node, then set From/To endpoints to trace depends_on / implements paths.
        </p>
        <div className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">From</span>
            <button
              type="button"
              className="truncate text-left text-foreground hover:underline"
              onClick={() => selectedNode && setPathEndpoint("from", selectedNode.id)}
            >
              {pathFromId ?? "—"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">To</span>
            <button
              type="button"
              className="truncate text-left text-foreground hover:underline"
              onClick={() => selectedNode && setPathEndpoint("to", selectedNode.id)}
            >
              {pathToId ?? "—"}
            </button>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onFindPath}
            disabled={!pathFromId || !pathToId}
            className="rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background disabled:opacity-40"
          >
            Find path
          </button>
          <button
            type="button"
            onClick={onClearPath}
            className="rounded-md border border-border px-3 py-1.5 text-xs"
          >
            Clear
          </button>
        </div>
        {highlightedPath && (
          <ol className="mt-3 max-h-32 space-y-1 overflow-y-auto text-xs text-muted">
            {highlightedPath.map((id) => {
              const node = graph.nodes.find((n) => n.id === id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    className="hover:text-foreground"
                    onClick={() => selectNode(id)}
                  >
                    {node?.label ?? id}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card/40 p-4">
        <h2 className="text-sm font-medium">Selection</h2>
        {!selectedNode ? (
          <p className="mt-2 text-xs text-muted">Click a node in the graph.</p>
        ) : (
          <div className="mt-2 space-y-2 text-sm">
            <p className="font-medium">{selectedNode.label}</p>
            <dl className="space-y-1 text-xs text-muted">
              <div className="flex justify-between gap-2">
                <dt>Kind</dt>
                <dd>{KIND_LABELS[selectedNode.kind]}</dd>
              </div>
              {selectedNode.track && (
                <div className="flex justify-between gap-2">
                  <dt>Track</dt>
                  <dd className="capitalize">{selectedNode.track}</dd>
                </div>
              )}
              {selectedNode.priority && (
                <div className="flex justify-between gap-2">
                  <dt>Priority</dt>
                  <dd>{selectedNode.priority}</dd>
                </div>
              )}
              {selectedNode.status && (
                <div className="flex justify-between gap-2">
                  <dt>Status</dt>
                  <dd className="text-right">{selectedNode.status}</dd>
                </div>
              )}
            </dl>
            {isGateBlocked(selectedNode, graph) && (
              <p className="rounded-md bg-rose-500/10 px-2 py-1 text-xs text-rose-300">
                Blocked by indexation gate (&lt;50% impression index)
              </p>
            )}
            {selectedNode.path && (
              <Link
                href={`https://github.com/fulcherethan/ai-playground/blob/main/${selectedNode.path}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs text-sky-400 hover:underline"
              >
                View source markdown
              </Link>
            )}
            <div className="pt-2">
              <p className="text-xs font-medium text-muted">Related</p>
              <ul className="mt-1 max-h-40 space-y-1 overflow-y-auto text-xs">
                {neighbors(graph, selectedNode.id).slice(0, 12).map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      className="text-left hover:text-foreground"
                      onClick={() => selectNode(n.id)}
                    >
                      {n.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card/40 p-4 text-xs text-muted">
        <p>
          Graph: {graph.stats.nodeCount} nodes, {graph.stats.edgeCount} edges
        </p>
        <p className="mt-1">Generated {new Date(graph.generatedAt).toLocaleString()}</p>
      </section>
    </aside>
  );
}
