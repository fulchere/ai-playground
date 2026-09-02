"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import {
  filterGraphData,
  isGateBlocked,
  useSiteGraphStore,
} from "@/lib/site-graph/store";
import {
  NODE_COLORS,
  shortestPath,
  type EdgeRel,
  type SiteGraph,
} from "@/lib/site-graph/schema";
import { SiteGraphPanel } from "./SiteGraphPanel";

const ForceGraph3D = dynamic(() => import("./SiteGraph3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[560px] items-center justify-center rounded-lg border border-border bg-card/40 text-sm text-muted">
      Loading 3D graph…
    </div>
  ),
});

const PATH_RELS: EdgeRel[] = ["depends_on", "implements", "derives_from", "gates", "closes"];

interface SiteGraphExplorerProps {
  graph: SiteGraph;
}

export function SiteGraphExplorer({ graph }: SiteGraphExplorerProps) {
  const {
    filters,
    selectedId,
    pathFromId,
    pathToId,
    highlightedPath,
    setGraph,
    selectNode,
    setHighlightedPath,
  } = useSiteGraphStore();

  useEffect(() => {
    setGraph(graph);
  }, [graph, setGraph]);

  const { nodes, edges } = useMemo(
    () => filterGraphData(graph, filters),
    [graph, filters],
  );

  const graphData = useMemo(() => {
    const pathSet = new Set(highlightedPath ?? []);
    const blockedIds = new Set(
      graph.nodes.filter((n) => isGateBlocked(n, graph)).map((n) => n.id),
    );

    return {
      nodes: nodes.map((n) => ({
        id: n.id,
        name: n.label,
        val: Math.max(1, (graph.indexes.adjacency[n.id]?.in.length ?? 0) + 1),
        color: blockedIds.has(n.id) ? "#fb7185" : NODE_COLORS[n.kind],
        layer: n.layer,
        kind: n.kind,
        blocked: blockedIds.has(n.id),
        pathActive: pathSet.has(n.id),
        dimmed: Boolean(highlightedPath && highlightedPath.length > 0 && !pathSet.has(n.id)),
      })),
      links: edges.map((e) => ({
        source: e.source,
        target: e.target,
        rel: e.rel,
        color:
          highlightedPath && highlightedPath.length > 0
            ? pathSet.has(e.source) && pathSet.has(e.target)
              ? "#fbbf24"
              : "rgba(148,163,184,0.08)"
            : e.rel === "gates"
              ? "rgba(244,114,182,0.7)"
              : "rgba(148,163,184,0.25)",
      })),
    };
  }, [nodes, edges, graph, highlightedPath]);

  const selectedNode = selectedId
    ? graph.nodes.find((n) => n.id === selectedId) ?? null
    : null;

  function handleFindPath() {
    if (!pathFromId || !pathToId) return;
    const path = shortestPath(graph.edges, pathFromId, pathToId, PATH_RELS);
    setHighlightedPath(path);
    if (path?.[0]) selectNode(path[0]);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <ForceGraph3D
          data={graphData}
          selectedId={selectedId}
          onNodeClick={(id) => selectNode(id)}
        />
        <p className="mt-2 text-xs text-muted">
          {nodes.length} nodes · {edges.length} edges · drag to orbit · scroll to zoom
        </p>
      </div>
      <SiteGraphPanel
        graph={graph}
        selectedNode={selectedNode}
        pathFromId={pathFromId}
        pathToId={pathToId}
        highlightedPath={highlightedPath}
        onFindPath={handleFindPath}
        onClearPath={() => setHighlightedPath(null)}
      />
    </div>
  );
}
