import { LAYER_BY_KIND, type SiteGraphNode } from "./schema";

const REST_PATTERN =
  /`(GET|POST|PUT|PATCH|DELETE)\s+(\/api\/[^\s`]+)`/gi;
const MCP_PATTERN = /`([a-z_]+)`/g;

export function parseProductCapabilities(content: string): SiteGraphNode[] {
  const nodes: SiteGraphNode[] = [];
  const seen = new Set<string>();

  const restSection = content.match(
    /Confirmed REST:([\s\S]*?)(?=\n\nConfirmed MCP|\n\nBilling:)/,
  );
  const restText = restSection?.[1] ?? content;

  for (const match of restText.matchAll(REST_PATTERN)) {
    const method = match[1]!.toUpperCase();
    const path = match[2]!;
    const slug = path.replace(/^\/api\/v1\//, "").replace(/\//g, "-");
    const id = `cap:rest:${slug}`;
    if (seen.has(id)) continue;
    seen.add(id);
    nodes.push({
      id,
      kind: "capability",
      label: `${method} ${path}`,
      layer: LAYER_BY_KIND.capability,
      track: "product",
      meta: { method, path, surface: "rest" },
    });
  }

  const mcpSection = content.match(/Confirmed MCP tools[^:]*:\s*([^\n]+)/);
  if (mcpSection?.[1]) {
    for (const tool of mcpSection[1].split(",")) {
      const name = tool.trim().replace(/`/g, "").replace(/\.$/, "");
      if (!name || name.includes("(")) continue;
      const id = `cap:mcp:${name}`;
      if (seen.has(id)) continue;
      seen.add(id);
      nodes.push({
        id,
        kind: "capability",
        label: `MCP ${name}`,
        layer: LAYER_BY_KIND.capability,
        track: "product",
        meta: { tool: name, surface: "mcp" },
      });
    }
  }

  const discoveryCaps = [
    { id: "cap:discovery:mcp-server", label: "MCP server /mcp" },
    { id: "cap:discovery:openapi", label: "OpenAPI /openapi.json" },
    { id: "cap:discovery:llms-txt", label: "llms.txt" },
    { id: "cap:discovery:api-catalog", label: "RFC 9727 API catalog" },
    { id: "cap:discovery:x402", label: "x402 pay-per-call" },
  ];

  for (const cap of discoveryCaps) {
    if (seen.has(cap.id)) continue;
    seen.add(cap.id);
    nodes.push({
      id: cap.id,
      kind: "capability",
      label: cap.label,
      layer: LAYER_BY_KIND.capability,
      track: "discoverability",
      meta: { surface: "discovery" },
    });
  }

  return nodes;
}
