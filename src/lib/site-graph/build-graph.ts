import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  edgesFromParsedDoc,
  parseMarkdownDoc,
  parsedDocToNode,
  parseTodoReadmeTracks,
} from "./parse-docs";
import { capabilityIdsForSegment, parsePseoSegments } from "./parse-pseo";
import { parseProductCapabilities } from "./parse-product";
import {
  finalizeGraph,
  LAYER_BY_KIND,
  nodeIdForDoc,
  type SiteGraphEdge,
  type SiteGraphNode,
} from "./schema";

function walkMarkdown(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walkMarkdown(full));
    else if (entry.endsWith(".md")) files.push(full);
  }
  return files;
}

function inferBacklogParentLinks(parsed: ReturnType<typeof parseMarkdownDoc>[]): SiteGraphEdge[] {
  const edges: SiteGraphEdge[] = [];
  for (const doc of parsed) {
    if (doc.kind !== "backlog") continue;
    const sourceId = nodeIdForDoc(doc.relativePath);
    const sourceMatch = doc.links.find(
      (l) =>
        l.resolved?.startsWith("docs/todo/") &&
        l.label.toLowerCase().includes("source backlog"),
    );
    if (sourceMatch?.resolved) {
      edges.push({
        id: `${sourceId}:derives_from:${nodeIdForDoc(sourceMatch.resolved)}`,
        source: sourceId,
        target: nodeIdForDoc(sourceMatch.resolved),
        rel: "derives_from",
      });
    }
    const parentTodo = doc.links.find(
      (l) =>
        l.resolved?.startsWith("docs/todo/") &&
        l.resolved !== doc.relativePath &&
        !l.resolved.includes("README"),
    );
    if (
      parentTodo?.resolved &&
      doc.relativePath.includes("implementation") &&
      !sourceMatch
    ) {
      edges.push({
        id: `${sourceId}:depends_on:${nodeIdForDoc(parentTodo.resolved)}`,
        source: sourceId,
        target: nodeIdForDoc(parentTodo.resolved),
        rel: "depends_on",
      });
    }
  }
  return edges;
}

const DEFAULT_PLAYBOOK_BY_TRACK: Record<string, string> = {
  discoverability: "docs/playbooks/discoverability-playbook.md",
  pseo: "docs/playbooks/programmatic-seo-playbook.md",
  monetization: "docs/playbooks/passive-income-runner-ups-playbook.md",
  growth: "docs/playbooks/growth-loops-playbook.md",
  performance: "docs/playbooks/cwv-playbook.md",
  auth: "docs/playbooks/growth-loops-playbook.md",
};

function inferDefaultPlaybookEdges(
  nodes: SiteGraphNode[],
  existingEdges: SiteGraphEdge[],
): SiteGraphEdge[] {
  const edges: SiteGraphEdge[] = [];
  const hasDerivesFrom = new Set(
    existingEdges.filter((e) => e.rel === "derives_from").map((e) => e.source),
  );

  for (const node of nodes) {
    if (node.kind !== "backlog" || hasDerivesFrom.has(node.id)) continue;
    const track = node.track ?? "general";
    const playbookPath = DEFAULT_PLAYBOOK_BY_TRACK[track];
    if (!playbookPath) continue;
    const playbookId = nodeIdForDoc(playbookPath);
    edges.push({
      id: `${node.id}:derives_from:${playbookId}:default`,
      source: node.id,
      target: playbookId,
      rel: "derives_from",
      meta: { inferred: true },
    });
  }
  return edges;
}

function inferSegmentFromDoc(doc: { relativePath: string; title: string }, content: string): string[] {
  const segments: string[] = [];
  const haystack = `${doc.relativePath} ${doc.title} ${content}`.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/sitemap|commercial shard|commercial-first/i, "commercial"],
    [/comparison|competitor/i, "comparisons"],
    [/best-api|best api/i, "best-api"],
    [/alternative/i, "alternatives"],
    [/integration/i, "integrations"],
    [/workflow/i, "workflows"],
    [/screenshot/i, "screenshots-head"],
    [/qr.?code|qr use/i, "qr-codes"],
    [/pdf/i, "pdf-conversions"],
    [/hub page|category hub/i, "hubs"],
  ];
  for (const [pattern, segment] of rules) {
    if (pattern.test(haystack)) segments.push(segment);
  }
  return segments;
}

function buildGateNodes(todoReadmeContent: string): SiteGraphNode[] {
  const gates: SiteGraphNode[] = [
    {
      id: "gate:impression-index-50",
      kind: "gate",
      label: "≥50% impression index",
      layer: LAYER_BY_KIND.gate,
      track: "pseo",
      meta: { threshold: 0.5, metric: "impression_index_rate" },
    },
    {
      id: "gate:indexation-pause",
      kind: "gate",
      label: "Publish paused (<50% index)",
      layer: LAYER_BY_KIND.gate,
      track: "pseo",
      meta: { active: todoReadmeContent.includes("Publish **paused**") },
    },
  ];

  const impressionMatch = todoReadmeContent.match(
    /Impression index rate[^|]*\|\s*\*\*([^|*]+)\*\*/,
  );
  if (impressionMatch) {
    gates[0]!.meta = {
      ...gates[0]!.meta,
      currentValue: impressionMatch[1]!.trim(),
    };
  }

  return gates;
}

function inferGateEdges(nodes: SiteGraphNode[]): SiteGraphEdge[] {
  const edges: SiteGraphEdge[] = [];
  const gate50 = "gate:impression-index-50";
  const gatePause = "gate:indexation-pause";

  for (const node of nodes) {
    if (node.kind !== "backlog") continue;
    const label = node.label.toLowerCase();
    const isMonetizationP0 =
      node.track === "monetization" &&
      (node.priority === "P0" || label.includes("compounding") || label.includes("pseo compounding"));
    if (isMonetizationP0) {
      edges.push({
        id: `${gate50}:gates:${node.id}`,
        source: gate50,
        target: node.id,
        rel: "gates",
        meta: { reason: "indexation gate" },
      });
      edges.push({
        id: `${gatePause}:gates:${node.id}`,
        source: gatePause,
        target: node.id,
        rel: "gates",
        meta: { reason: "publish paused" },
      });
    }
  }

  edges.push({
    id: `${gatePause}:depends_on:${gate50}`,
    source: gatePause,
    target: gate50,
    rel: "depends_on",
  });

  const indexationGates = nodes.find((n) => n.id === "doc:ops/indexation-gates");
  if (indexationGates) {
    edges.push({
      id: `doc:ops/indexation-gates:monitors:${gate50}`,
      source: indexationGates.id,
      target: gate50,
      rel: "monitors",
    });
  }

  return edges;
}

function inferDependsOnFromContent(
  doc: { id: string; relativePath: string },
  content: string,
  nodeIds: Set<string>,
): SiteGraphEdge[] {
  const edges: SiteGraphEdge[] = [];
  if (/hold until.*50%|≥50% impression|gated on indexation/i.test(content)) {
    if (nodeIds.has("gate:impression-index-50")) {
      edges.push({
        id: `${doc.id}:depends_on:gate:impression-index-50`,
        source: doc.id,
        target: "gate:impression-index-50",
        rel: "depends_on",
      });
    }
  }
  if (/discoverability phase 1|phase 0 ops/i.test(content) && doc.relativePath.includes("monetization")) {
    const phase1 = "doc:todo/discoverability-phase1";
    if (nodeIds.has(phase1)) {
      edges.push({
        id: `${doc.id}:depends_on:${phase1}`,
        source: doc.id,
        target: phase1,
        rel: "depends_on",
      });
    }
  }
  return edges;
}

export function buildSiteGraph(repoRoot: string) {
  const docsRoot = join(repoRoot, "docs");
  const productPath = join(repoRoot, "PRODUCT.md");

  const mdFiles = walkMarkdown(docsRoot);
  const parsed = mdFiles.map((f) => parseMarkdownDoc(f, docsRoot, readFileSync(f, "utf8")));

  const todoReadmePath = join(docsRoot, "todo/README.md");
  const todoTracks = existsSync(todoReadmePath)
    ? parseTodoReadmeTracks(readFileSync(todoReadmePath, "utf8"))
    : new Map();
  const todoReadmeContent = existsSync(todoReadmePath)
    ? readFileSync(todoReadmePath, "utf8")
    : "";

  for (const doc of parsed) {
    const trackInfo = todoTracks.get(doc.relativePath);
    if (trackInfo?.priority) doc.priority = trackInfo.priority;
  }

  const docNodes = parsed.map(parsedDocToNode);
  const capabilityNodes = existsSync(productPath)
    ? parseProductCapabilities(readFileSync(productPath, "utf8"))
    : [];
  const segmentNodes = parsePseoSegments(repoRoot);
  const gateNodes = buildGateNodes(todoReadmeContent);

  const codePaths = new Set<string>();
  for (const doc of parsed) {
    for (const ref of doc.codeRefs) codePaths.add(ref);
  }
  const codeNodes: SiteGraphNode[] = [...codePaths].map((codePath) => ({
    id: `code:${codePath}`,
    kind: "code" as const,
    label: codePath.split("/").pop() ?? codePath,
    layer: LAYER_BY_KIND.code,
    track: "engineering",
    path: codePath,
    meta: { codePath },
  }));

  const nodes: SiteGraphNode[] = [
    ...docNodes,
    ...capabilityNodes,
    ...segmentNodes,
    ...gateNodes,
    ...codeNodes,
  ];

  const nodeIds = new Set(nodes.map((n) => n.id));
  const allEdges: SiteGraphEdge[] = [];
  const unresolvedLinks: Array<{ from: string; href: string }> = [];

  for (const doc of parsed) {
    const { edges, unresolved } = edgesFromParsedDoc(doc, nodeIds);
    allEdges.push(...edges);
    unresolvedLinks.push(...unresolved);
  }

  allEdges.push(...inferBacklogParentLinks(parsed));

  for (const doc of parsed) {
    if (doc.kind !== "initiative") continue;
    const docId = nodeIdForDoc(doc.relativePath);
    const content = readFileSync(doc.absolutePath, "utf8");
    for (const segment of inferSegmentFromDoc(doc, content)) {
      const segmentId = `pseo:segment:${segment}`;
      if (nodeIds.has(segmentId)) {
        allEdges.push({
          id: `${docId}:implements:${segmentId}`,
          source: docId,
          target: segmentId,
          rel: "implements",
        });
      }
    }
    for (const capId of capabilityIdsForSegment("integrations")) {
      if (/mcp|agent|discovery|well-known/i.test(content) && nodeIds.has(capId)) {
        allEdges.push({
          id: `${docId}:implements:${capId}`,
          source: docId,
          target: capId,
          rel: "implements",
        });
      }
    }
  }

  for (const segment of segmentNodes) {
    const caps = (segment.meta?.capabilities as string[] | undefined) ?? [];
    for (const capId of caps) {
      if (nodeIds.has(capId)) {
        allEdges.push({
          id: `${segment.id}:part_of:${capId}`,
          source: segment.id,
          target: capId,
          rel: "part_of",
        });
      }
    }
  }

  for (const doc of parsed) {
    const content = readFileSync(doc.absolutePath, "utf8");
    const id = nodeIdForDoc(doc.relativePath);
    allEdges.push(...inferDependsOnFromContent({ id, relativePath: doc.relativePath }, content, nodeIds));
  }

  allEdges.push(...inferGateEdges(nodes));

  allEdges.push(...inferDefaultPlaybookEdges(nodes, allEdges));

  const edgeKey = new Set<string>();
  const dedupedEdges = allEdges.filter((e) => {
    const key = `${e.source}|${e.target}|${e.rel}`;
    if (edgeKey.has(key)) return false;
    edgeKey.add(key);
    return true;
  });

  return finalizeGraph(nodes, dedupedEdges, unresolvedLinks);
}

export function writeSiteGraph(repoRoot: string, graph = buildSiteGraph(repoRoot)): string {
  const outDir = join(repoRoot, "data/site-graph");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "graph.json");
  writeFileSync(outPath, `${JSON.stringify(graph, null, 2)}\n`, "utf8");
  return outPath;
}

export function loadSiteGraph(repoRoot: string) {
  const path = join(repoRoot, "data/site-graph/graph.json");
  if (!existsSync(path)) return buildSiteGraph(repoRoot);
  return JSON.parse(readFileSync(path, "utf8"));
}
