export const GRAPH_VERSION = 1;

export const NODE_KINDS = [
  "capability",
  "route_cluster",
  "playbook",
  "initiative",
  "backlog",
  "ops",
  "code",
  "gate",
] as const;

export type NodeKind = (typeof NODE_KINDS)[number];

export const EDGE_RELS = [
  "derives_from",
  "closes",
  "implements",
  "depends_on",
  "gates",
  "references",
  "part_of",
  "monitors",
] as const;

export type EdgeRel = (typeof EDGE_RELS)[number];

export const PRIORITIES = ["P0", "P1", "P2", "P3"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const LAYER_BY_KIND: Record<NodeKind, number> = {
  playbook: 4,
  capability: 3,
  route_cluster: 2,
  initiative: 1,
  backlog: 0,
  code: 0.5,
  ops: -1,
  gate: -1,
};

export interface SiteGraphNode {
  id: string;
  kind: NodeKind;
  label: string;
  layer: number;
  track?: string;
  priority?: Priority;
  status?: string;
  path?: string;
  meta?: Record<string, unknown>;
}

export interface SiteGraphEdge {
  id: string;
  source: string;
  target: string;
  rel: EdgeRel;
  meta?: Record<string, unknown>;
}

export interface GraphIndexes {
  byKind: Record<NodeKind, string[]>;
  byTrack: Record<string, string[]>;
  byLayer: Record<string, string[]>;
  adjacency: Record<string, { out: string[]; in: string[] }>;
}

export interface GraphStats {
  nodeCount: number;
  edgeCount: number;
  orphans: string[];
  unresolvedLinks: Array<{ from: string; href: string }>;
  cycles: string[][];
  warnings: string[];
  errors: string[];
}

export interface SiteGraph {
  version: number;
  generatedAt: string;
  nodes: SiteGraphNode[];
  edges: SiteGraphEdge[];
  indexes: GraphIndexes;
  stats: GraphStats;
}

export interface ValidationIssue {
  level: "error" | "warning" | "info";
  message: string;
  nodeId?: string;
}

const CYCLIC_RELS: EdgeRel[] = ["depends_on", "gates"];

export function nodeIdForDoc(relativePath: string): string {
  const normalized = relativePath.replace(/^docs\//, "").replace(/\.md$/, "");
  const segment = normalized.split("/")[0];
  if (segment === "playbooks") return `doc:playbooks/${normalized.slice("playbooks/".length)}`;
  if (segment === "done") return `doc:done/${normalized.slice("done/".length)}`;
  if (segment === "todo") return `doc:todo/${normalized.slice("todo/".length)}`;
  if (segment === "ops") return `doc:ops/${normalized.slice("ops/".length)}`;
  return `doc:${normalized}`;
}

export function buildIndexes(nodes: SiteGraphNode[], edges: SiteGraphEdge[]): GraphIndexes {
  const byKind = Object.fromEntries(NODE_KINDS.map((k) => [k, [] as string[]])) as Record<
    NodeKind,
    string[]
  >;
  const byTrack: Record<string, string[]> = {};
  const byLayer: Record<string, string[]> = {};
  const adjacency: GraphIndexes["adjacency"] = {};

  for (const node of nodes) {
    byKind[node.kind].push(node.id);
    const track = node.track ?? "general";
    byTrack[track] ??= [];
    byTrack[track].push(node.id);
    const layerKey = String(node.layer);
    byLayer[layerKey] ??= [];
    byLayer[layerKey].push(node.id);
    adjacency[node.id] = { out: [], in: [] };
  }

  for (const edge of edges) {
    adjacency[edge.source]?.out.push(edge.target);
    adjacency[edge.target]?.in.push(edge.source);
  }

  return { byKind, byTrack, byLayer, adjacency };
}

export function detectCycles(
  edges: SiteGraphEdge[],
  relFilter: EdgeRel[] = CYCLIC_RELS,
): string[][] {
  const adj = new Map<string, string[]>();
  for (const edge of edges) {
    if (!relFilter.includes(edge.rel)) continue;
    const list = adj.get(edge.source) ?? [];
    list.push(edge.target);
    adj.set(edge.source, list);
  }

  const cycles: string[][] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];

  function dfs(node: string): void {
    if (visited.has(node)) return;
    if (visiting.has(node)) {
      const start = stack.indexOf(node);
      if (start >= 0) cycles.push(stack.slice(start).concat(node));
      return;
    }
    visiting.add(node);
    stack.push(node);
    for (const next of adj.get(node) ?? []) dfs(next);
    stack.pop();
    visiting.delete(node);
    visited.add(node);
  }

  for (const node of adj.keys()) dfs(node);
  return cycles;
}

export function shortestPath(
  edges: SiteGraphEdge[],
  from: string,
  to: string,
  relFilter?: EdgeRel[],
): string[] | null {
  const adj = new Map<string, string[]>();
  for (const edge of edges) {
    if (relFilter && !relFilter.includes(edge.rel)) continue;
    const list = adj.get(edge.source) ?? [];
    list.push(edge.target);
    adj.set(edge.source, list);
  }

  const queue: Array<{ id: string; path: string[] }> = [{ id: from, path: [from] }];
  const seen = new Set<string>([from]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.id === to) return current.path;
    for (const next of adj.get(current.id) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push({ id: next, path: [...current.path, next] });
    }
  }
  return null;
}

export function validateGraph(graph: Omit<SiteGraph, "indexes" | "stats">): GraphStats {
  const nodeIds = new Set(graph.nodes.map((n) => n.id));
  const errors: string[] = [];
  const warnings: string[] = [];
  const orphans: string[] = [];

  for (const edge of graph.edges) {
    if (!nodeIds.has(edge.source)) errors.push(`Missing source node: ${edge.source}`);
    if (!nodeIds.has(edge.target)) errors.push(`Missing target node: ${edge.target}`);
  }

  const indexes = buildIndexes(graph.nodes, graph.edges);

  for (const node of graph.nodes) {
    const degree =
      (indexes.adjacency[node.id]?.in.length ?? 0) +
      (indexes.adjacency[node.id]?.out.length ?? 0);
    if (degree === 0) orphans.push(node.id);
  }

  for (const node of graph.nodes) {
    if (node.kind !== "backlog") continue;
    if (node.id === "doc:README" || node.id === "doc:todo/README") continue;
    const hasPlaybook = graph.edges.some(
      (e) => e.source === node.id && e.rel === "derives_from",
    );
    if (!hasPlaybook) {
      errors.push(`Backlog without playbook link: ${node.id}`);
    }
  }

  for (const node of graph.nodes) {
    if (node.kind !== "initiative") continue;
    const implementsCount = graph.edges.filter(
      (e) => e.source === node.id && e.rel === "implements",
    ).length;
    if (implementsCount === 0 && node.id !== "doc:done/README") {
      warnings.push(`Done initiative with no implements edges: ${node.id}`);
    }
  }

  const cycles = detectCycles(graph.edges);
  for (const cycle of cycles) {
    errors.push(`Dependency cycle: ${cycle.join(" → ")}`);
  }

  return {
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    orphans,
    unresolvedLinks: [],
    cycles,
    warnings,
    errors,
  };
}

export function finalizeGraph(
  nodes: SiteGraphNode[],
  edges: SiteGraphEdge[],
  unresolvedLinks: GraphStats["unresolvedLinks"],
): SiteGraph {
  const partial = { version: GRAPH_VERSION, generatedAt: new Date().toISOString(), nodes, edges };
  const stats = validateGraph(partial);
  stats.unresolvedLinks = unresolvedLinks;
  const indexes = buildIndexes(nodes, edges);
  return { ...partial, indexes, stats };
}

export const NODE_COLORS: Record<NodeKind, string> = {
  capability: "#60a5fa",
  route_cluster: "#818cf8",
  playbook: "#94a3b8",
  initiative: "#34d399",
  backlog: "#fbbf24",
  ops: "#f87171",
  code: "#6b7280",
  gate: "#f472b6",
};
