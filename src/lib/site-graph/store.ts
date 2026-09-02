"use client";

import { create } from "zustand";
import type { EdgeRel, NodeKind, SiteGraph, SiteGraphNode } from "./schema";

export interface GraphFilters {
  kinds: Set<NodeKind>;
  tracks: Set<string>;
  layers: Set<number>;
  showGatesOnly: boolean;
  searchQuery: string;
}

interface SiteGraphStore {
  graph: SiteGraph | null;
  selectedId: string | null;
  pathFromId: string | null;
  pathToId: string | null;
  highlightedPath: string[] | null;
  filters: GraphFilters;
  setGraph: (graph: SiteGraph) => void;
  selectNode: (id: string | null) => void;
  setPathEndpoint: (role: "from" | "to", id: string | null) => void;
  setHighlightedPath: (path: string[] | null) => void;
  toggleKind: (kind: NodeKind) => void;
  toggleTrack: (track: string) => void;
  toggleLayer: (layer: number) => void;
  setShowGatesOnly: (value: boolean) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

const ALL_KINDS: NodeKind[] = [
  "capability",
  "route_cluster",
  "playbook",
  "initiative",
  "backlog",
  "ops",
  "code",
  "gate",
];

function defaultFilters(graph: SiteGraph | null): GraphFilters {
  const tracks = new Set<string>();
  if (graph) {
    for (const node of graph.nodes) {
      if (node.track) tracks.add(node.track);
    }
  }
  return {
    kinds: new Set(ALL_KINDS),
    tracks,
    layers: new Set([-1, 0, 0.5, 1, 2, 3, 4]),
    showGatesOnly: false,
    searchQuery: "",
  };
}

export function nodeMatchesFilters(node: SiteGraphNode, filters: GraphFilters): boolean {
  if (!filters.kinds.has(node.kind)) return false;
  if (node.track && filters.tracks.size > 0 && !filters.tracks.has(node.track)) return false;
  if (!filters.layers.has(node.layer)) return false;
  if (filters.showGatesOnly && node.kind !== "gate" && node.kind !== "backlog") return false;
  if (filters.searchQuery) {
    const q = filters.searchQuery.toLowerCase();
    if (
      !node.label.toLowerCase().includes(q) &&
      !node.id.toLowerCase().includes(q) &&
      !(node.path?.toLowerCase().includes(q) ?? false)
    ) {
      return false;
    }
  }
  return true;
}

export function filterGraphData(graph: SiteGraph, filters: GraphFilters) {
  const visibleIds = new Set(
    graph.nodes.filter((n) => nodeMatchesFilters(n, filters)).map((n) => n.id),
  );
  return {
    nodes: graph.nodes.filter((n) => visibleIds.has(n.id)),
    edges: graph.edges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target)),
  };
}

export function isGateBlocked(node: SiteGraphNode, graph: SiteGraph): boolean {
  if (node.kind !== "backlog") return false;
  return graph.edges.some(
    (e) =>
      e.target === node.id &&
      e.rel === "gates" &&
      (e.source === "gate:impression-index-50" || e.source === "gate:indexation-pause"),
  );
}

export function neighbors(graph: SiteGraph, nodeId: string, rels?: EdgeRel[]): SiteGraphNode[] {
  const ids = new Set<string>();
  for (const edge of graph.edges) {
    if (rels && !rels.includes(edge.rel)) continue;
    if (edge.source === nodeId) ids.add(edge.target);
    if (edge.target === nodeId) ids.add(edge.source);
  }
  return graph.nodes.filter((n) => ids.has(n.id));
}

export const useSiteGraphStore = create<SiteGraphStore>((set, get) => ({
  graph: null,
  selectedId: null,
  pathFromId: null,
  pathToId: null,
  highlightedPath: null,
  filters: defaultFilters(null),
  setGraph: (graph) =>
    set({
      graph,
      filters: defaultFilters(graph),
    }),
  selectNode: (id) => set({ selectedId: id }),
  setPathEndpoint: (role, id) =>
    set(role === "from" ? { pathFromId: id } : { pathToId: id }),
  setHighlightedPath: (path) => set({ highlightedPath: path }),
  toggleKind: (kind) =>
    set((state) => {
      const kinds = new Set(state.filters.kinds);
      if (kinds.has(kind)) kinds.delete(kind);
      else kinds.add(kind);
      return { filters: { ...state.filters, kinds } };
    }),
  toggleTrack: (track) =>
    set((state) => {
      const tracks = new Set(state.filters.tracks);
      if (tracks.has(track)) tracks.delete(track);
      else tracks.add(track);
      return { filters: { ...state.filters, tracks } };
    }),
  toggleLayer: (layer) =>
    set((state) => {
      const layers = new Set(state.filters.layers);
      if (layers.has(layer)) layers.delete(layer);
      else layers.add(layer);
      return { filters: { ...state.filters, layers } };
    }),
  setShowGatesOnly: (value) =>
    set((state) => ({ filters: { ...state.filters, showGatesOnly: value } })),
  setSearchQuery: (query) =>
    set((state) => ({ filters: { ...state.filters, searchQuery: query } })),
  resetFilters: () => {
    const { graph } = get();
    set({ filters: defaultFilters(graph) });
  },
}));
