import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { LAYER_BY_KIND, type SiteGraphNode } from "./schema";

export const SITEMAP_SEGMENTS = [
  "commercial",
  "static",
  "hubs",
  "comparisons",
  "best-api",
  "pdf-conversions",
  "alternatives",
  "integrations",
  "workflows",
  "screenshots-head",
  "qr-codes",
] as const;

const SEGMENT_LABELS: Record<string, string> = {
  commercial: "Commercial shard",
  static: "Static core routes",
  hubs: "Category hubs",
  comparisons: "Comparisons",
  "best-api": "Best API matrix",
  "pdf-conversions": "PDF conversions",
  alternatives: "Alternatives",
  integrations: "Integrations",
  workflows: "Workflows",
  "screenshots-head": "Screenshots (head)",
  "qr-codes": "QR use cases",
};

const SEGMENT_TO_CAPABILITY: Record<string, string[]> = {
  commercial: ["cap:rest:screenshot", "cap:rest:pdf"],
  comparisons: ["cap:rest:screenshot"],
  "best-api": ["cap:rest:screenshot"],
  alternatives: ["cap:rest:screenshot"],
  integrations: ["cap:mcp:capture_screenshot", "cap:mcp:render_pdf"],
  workflows: ["cap:mcp:capture_screenshot", "cap:mcp:render_pdf"],
  "screenshots-head": ["cap:rest:screenshot", "cap:mcp:capture_screenshot"],
  "pdf-conversions": ["cap:rest:pdf", "cap:mcp:render_pdf"],
  "qr-codes": ["cap:rest:qr", "cap:mcp:generate_qr"],
};

const JSON_COUNTS: Record<string, string> = {
  comparisons: "competitors.json",
  alternatives: "competitors.json",
  integrations: "integrations.json",
  "best-api": "best-api-matrix.json",
  "pdf-conversions": "pdf-formats.json",
  "qr-codes": "qr-use-cases.json",
  "screenshots-head": "screenshot-targets.json",
};

function countJsonArray(repoRoot: string, filename: string): number | undefined {
  const path = join(repoRoot, "data/pseo", filename);
  if (!existsSync(path)) return undefined;
  try {
    const data = JSON.parse(readFileSync(path, "utf8"));
    return Array.isArray(data) ? data.length : undefined;
  } catch {
    return undefined;
  }
}

export function parsePseoSegments(repoRoot: string): SiteGraphNode[] {
  return SITEMAP_SEGMENTS.map((segment) => {
    const jsonFile = JSON_COUNTS[segment];
    const pageCount = jsonFile ? countJsonArray(repoRoot, jsonFile) : undefined;
    return {
      id: `pseo:segment:${segment}`,
      kind: "route_cluster" as const,
      label: SEGMENT_LABELS[segment] ?? segment,
      layer: LAYER_BY_KIND.route_cluster,
      track: "pseo",
      meta: {
        segment,
        pageCount,
        capabilities: SEGMENT_TO_CAPABILITY[segment] ?? [],
      },
    };
  });
}

export function capabilityIdsForSegment(segment: string): string[] {
  return SEGMENT_TO_CAPABILITY[segment] ?? [];
}
