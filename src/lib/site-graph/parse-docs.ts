import { readFileSync } from "node:fs";
import { basename, dirname, join, normalize, relative, resolve } from "node:path";
import {
  LAYER_BY_KIND,
  nodeIdForDoc,
  type NodeKind,
  type Priority,
  type SiteGraphEdge,
  type SiteGraphNode,
} from "./schema";

export interface ParsedDoc {
  relativePath: string;
  absolutePath: string;
  title: string;
  kind: NodeKind;
  track?: string;
  priority?: Priority;
  status?: string;
  completed?: string;
  links: Array<{ href: string; label: string; resolved?: string }>;
  playbookLink?: string;
  sourceBacklogLink?: string;
  doneRecordLinks: string[];
  codeRefs: string[];
  openItems: number;
  closedItems: number;
  graphFrontmatter?: {
    implements?: string[];
    depends_on?: string[];
    track?: string;
    priority?: Priority;
  };
}

const TRACK_PATTERNS: Array<{ pattern: RegExp; track: string }> = [
  { pattern: /discoverability/i, track: "discoverability" },
  { pattern: /pseo|programmatic-seo|indexation|sitemap/i, track: "pseo" },
  { pattern: /monetization|benchmark-data|billing|stripe|payg|x402/i, track: "monetization" },
  { pattern: /growth|conversion|referral|email|badge/i, track: "growth" },
  { pattern: /cwv|performance|asset|cdn|crux/i, track: "performance" },
  { pattern: /auth|oauth|signup|fraud|trust/i, track: "auth" },
  { pattern: /agent|mcp|openapi|well-known|discovery/i, track: "discoverability" },
];

export function inferTrack(relativePath: string, title: string, content: string): string {
  const haystack = `${relativePath} ${title} ${content.slice(0, 500)}`;
  for (const { pattern, track } of TRACK_PATTERNS) {
    if (pattern.test(haystack)) return track;
  }
  return "general";
}

export function inferPriority(content: string, relativePath: string): Priority | undefined {
  const pMatch = content.match(/\*\*P([0-3])\*\*/);
  if (pMatch) return `P${pMatch[1]}` as Priority;
  if (relativePath.includes("todo/README")) return undefined;
  const tableMatch = content.match(/\|\s*\*\*P([0-3])\*\*/);
  if (tableMatch) return `P${tableMatch[1]}` as Priority;
  return undefined;
}

function docKindFromPath(relativePath: string): NodeKind {
  if (relativePath.startsWith("docs/playbooks/")) return "playbook";
  if (relativePath.startsWith("docs/done/")) return "initiative";
  if (relativePath.startsWith("docs/todo/")) return "backlog";
  if (relativePath.startsWith("docs/ops/")) return "ops";
  return "backlog";
}

function parseFrontmatter(content: string): {
  body: string;
  graph?: ParsedDoc["graphFrontmatter"];
} {
  if (!content.startsWith("---\n")) return { body: content };
  const end = content.indexOf("\n---\n", 4);
  if (end < 0) return { body: content };
  const fm = content.slice(4, end);
  const body = content.slice(end + 5);
  const graph: ParsedDoc["graphFrontmatter"] = {};
  const implementsMatch = fm.match(/implements:\s*\[([^\]]*)\]/);
  if (implementsMatch) {
    graph.implements = implementsMatch[1]!
      .split(",")
      .map((s) => s.trim().replace(/['"]/g, ""))
      .filter(Boolean);
  }
  const dependsMatch = fm.match(/depends_on:\s*\[([^\]]*)\]/);
  if (dependsMatch) {
    graph.depends_on = dependsMatch[1]!
      .split(",")
      .map((s) => s.trim().replace(/['"]/g, ""))
      .filter(Boolean);
  }
  const trackMatch = fm.match(/track:\s*(\S+)/);
  if (trackMatch) graph.track = trackMatch[1];
  const priorityMatch = fm.match(/priority:\s*(P[0-3])/);
  if (priorityMatch) graph.priority = priorityMatch[1] as Priority;
  return { body, graph: Object.keys(graph).length ? graph : undefined };
}

export function resolveDocLink(fromRelativePath: string, href: string, docsRoot: string): string | null {
  if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("#")) {
    return null;
  }
  const fromDir = dirname(fromRelativePath);
  let target = normalize(join(fromDir, href)).replace(/\\/g, "/");
  if (!target.endsWith(".md")) {
    if (target.endsWith("/README")) target += ".md";
    else if (!target.includes(".")) target += ".md";
  }
  const abs = resolve(docsRoot, "..", target);
  const docsAbs = resolve(docsRoot);
  if (!abs.startsWith(docsAbs) && !abs.includes("/docs/")) {
    const fromRepo = resolve(docsRoot, "..", target);
    if (fromRepo.includes("/docs/")) return target.startsWith("docs/") ? target : `docs/${relative(resolve(docsRoot, ".."), fromRepo)}`;
  }
  const rel = relative(resolve(docsRoot, ".."), abs).replace(/\\/g, "/");
  if (!rel.startsWith("docs/") || !rel.endsWith(".md")) return null;
  return rel;
}

export function parseMarkdownDoc(
  absolutePath: string,
  docsRoot: string,
  content: string,
): ParsedDoc {
  const repoRoot = resolve(docsRoot, "..");
  const relativePath = relative(repoRoot, absolutePath).replace(/\\/g, "/");
  const { body, graph: graphFrontmatter } = parseFrontmatter(content);

  const titleMatch = body.match(/^#\s+(.+)$/m);
  const title = titleMatch?.[1]?.trim() ?? basename(relativePath, ".md");
  const kind = docKindFromPath(relativePath);

  const links: ParsedDoc["links"] = [];
  for (const match of body.matchAll(/\[([^\]]*)\]\(([^)]+)\)/g)) {
    const label = match[1] ?? "";
    const href = match[2] ?? "";
    const resolved = resolveDocLink(relativePath, href, docsRoot) ?? undefined;
    links.push({ href, label, resolved: resolved ?? undefined });
  }

  const playbookLine =
    body.match(/\*\*Playbook:\*\*\s*\[([^\]]*)\]\(([^)]+)\)/) ??
    body.match(/\*\*Strategy source:\*\*\s*\[([^\]]*)\]\(([^)]+)\)/);
  let playbookLink = playbookLine?.[2]
    ? resolveDocLink(relativePath, playbookLine[2], docsRoot) ?? undefined
    : undefined;

  if (!playbookLink) {
    for (const match of body.matchAll(/\[([^\]]*)\]\(([^)]*playbooks\/[^)]+\.md)\)/g)) {
      const resolved = resolveDocLink(relativePath, match[2]!, docsRoot);
      if (resolved) {
        playbookLink = resolved;
        break;
      }
    }
  }

  const sourceBacklogLine = body.match(/\*\*Source backlog:\*\*\s*\[([^\]]*)\]\(([^)]+)\)/);
  const sourceBacklogLink = sourceBacklogLine?.[2]
    ? resolveDocLink(relativePath, sourceBacklogLine[2], docsRoot) ?? undefined
    : undefined;

  const doneRecordLinks: string[] = [];
  for (const match of body.matchAll(/\*\*Done record:\*\*\s*\[([^\]]*)\]\(([^)]+)\)/g)) {
    const resolved = resolveDocLink(relativePath, match[2]!, docsRoot);
    if (resolved) doneRecordLinks.push(resolved);
  }
  for (const match of body.matchAll(/\[([^\]]*)\]\(([^)]*done\/[^)]+\.md)\)/g)) {
    const resolved = resolveDocLink(relativePath, match[2]!, docsRoot);
    if (resolved && !doneRecordLinks.includes(resolved)) doneRecordLinks.push(resolved);
  }

  const codeRefs = new Set<string>();
  for (const match of body.matchAll(/`((?:src|scripts)\/[^`\s]+)`/g)) {
    codeRefs.add(match[1]!);
  }
  for (const match of body.matchAll(/\|\s*`((?:src|scripts)\/[^`]+)`\s*\|/g)) {
    codeRefs.add(match[1]!);
  }
  for (const match of body.matchAll(/\|\s*((?:src|scripts)\/[^\s|]+)\s*\|/g)) {
    codeRefs.add(match[1]!);
  }

  const statusMatch = body.match(/\*\*Status:\*\*\s*([^\n]+)/);
  const completedMatch = body.match(/\*\*Completed:\*\*\s*([^\n]+)/);

  const openItems = (body.match(/^- \[ \]/gm) ?? []).length;
  const closedItems = (body.match(/^- \[x\]/gim) ?? []).length;

  return {
    relativePath,
    absolutePath,
    title,
    kind,
    track: graphFrontmatter?.track ?? inferTrack(relativePath, title, body),
    priority: graphFrontmatter?.priority ?? inferPriority(body, relativePath),
    status: statusMatch?.[1]?.trim(),
    completed: completedMatch?.[1]?.trim(),
    links,
    playbookLink,
    sourceBacklogLink,
    doneRecordLinks,
    codeRefs: [...codeRefs],
    openItems,
    closedItems,
    graphFrontmatter,
  };
}

export function parsedDocToNode(doc: ParsedDoc): SiteGraphNode {
  return {
    id: nodeIdForDoc(doc.relativePath),
    kind: doc.kind,
    label: doc.title,
    layer: LAYER_BY_KIND[doc.kind],
    track: doc.track,
    priority: doc.priority,
    status: doc.status,
    path: doc.relativePath,
    meta: {
      completed: doc.completed,
      openItems: doc.openItems,
      closedItems: doc.closedItems,
    },
  };
}

export function edgesFromParsedDoc(
  doc: ParsedDoc,
  nodeIds: Set<string>,
): { edges: SiteGraphEdge[]; unresolved: Array<{ from: string; href: string }> } {
  const edges: SiteGraphEdge[] = [];
  const unresolved: Array<{ from: string; href: string }> = [];
  const sourceId = nodeIdForDoc(doc.relativePath);
  let edgeIdx = 0;

  const addEdge = (targetId: string, rel: SiteGraphEdge["rel"], meta?: Record<string, unknown>) => {
    if (!nodeIds.has(targetId)) return;
    edges.push({
      id: `${sourceId}:${rel}:${targetId}:${edgeIdx++}`,
      source: sourceId,
      target: targetId,
      rel,
      meta,
    });
  };

  if (doc.playbookLink) {
    const targetId = nodeIdForDoc(doc.playbookLink);
    if (nodeIds.has(targetId)) addEdge(targetId, "derives_from");
    else unresolved.push({ from: sourceId, href: doc.playbookLink });
  }

  for (const link of doc.links) {
    if (!link.resolved) {
      if (link.href.endsWith(".md") && !link.href.startsWith("http")) {
        unresolved.push({ from: sourceId, href: link.href });
      }
      continue;
    }
    addEdge(nodeIdForDoc(link.resolved), "references", { label: link.label });
  }

  for (const donePath of doc.doneRecordLinks) {
    const targetId = nodeIdForDoc(donePath);
    if (doc.kind === "backlog") {
      if (nodeIds.has(targetId)) {
        edges.push({
          id: `${targetId}:closes:${sourceId}:${edgeIdx++}`,
          source: targetId,
          target: sourceId,
          rel: "closes",
        });
      }
    }
  }

  for (const codePath of doc.codeRefs) {
    const codeId = `code:${codePath}`;
    if (nodeIds.has(codeId) && doc.kind === "initiative") {
      addEdge(codeId, "implements", { codePath });
    }
  }

  if (doc.graphFrontmatter?.implements) {
    for (const target of doc.graphFrontmatter.implements) {
      addEdge(target, "implements");
    }
  }

  if (doc.sourceBacklogLink) {
    const parentId = nodeIdForDoc(doc.sourceBacklogLink);
    if (nodeIds.has(parentId)) addEdge(parentId, "depends_on");
  }

  if (doc.graphFrontmatter?.depends_on) {
    for (const target of doc.graphFrontmatter.depends_on) {
      addEdge(target, "depends_on");
    }
  }

  return { edges, unresolved };
}

export function parseTodoReadmeTracks(content: string): Map<string, { priority?: Priority; playbook?: string }> {
  const map = new Map<string, { priority?: Priority; playbook?: string }>();
  for (const match of content.matchAll(
    /\|\s*\*\*([^|*]+)\*\*[^|]*\|\s*\[([^\]]+)\]\(\.\/([^)]+)\)[^|]*\|\s*\*\*(P[0-3])\*\*/g,
  )) {
    map.set(`docs/todo/${match[3]}`, { priority: match[4] as Priority });
  }
  return map;
}

export function readDocFile(path: string): string {
  return readFileSync(path, "utf8");
}
