/** Static MCP tool definitions - single source for /mcp and server-card.json. */

export type McpToolAnnotation = {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
  openWorldHint?: boolean;
};

export type McpTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: McpToolAnnotation;
  /** Legacy alias names still accepted by tools/call */
  aliases?: string[];
};

const imageOrUrlOneOf = {
  oneOf: [
    { required: ["imageBase64"] },
    { required: ["imageUrl"] },
  ],
};

const urlOrHtmlOneOf = {
  oneOf: [{ required: ["url"] }, { required: ["html"] }],
};

export const MCP_TOOLS: McpTool[] = [
  {
    name: "forgekit_generate_qr",
    aliases: ["generate_qr"],
    description:
      "Generate a PNG or SVG QR code. Returns image bytes via the REST API. " +
      "Output: binary image (PNG/SVG) or error JSON.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        data: { type: "string", description: "Payload to encode (URL, text, etc.)" },
        size: { type: "number", default: 256, description: "Image size in pixels" },
        format: { type: "string", enum: ["png", "svg"], default: "png" },
      },
      required: ["data"],
    },
  },
  {
    name: "forgekit_decode_qr",
    aliases: ["decode_qr"],
    description:
      "Decode a QR code from a base64 image or public HTTPS image URL. " +
      "Output: { data: string } with decoded payload.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {
        imageBase64: { type: "string", description: "Raw image bytes as base64" },
        imageUrl: { type: "string", format: "uri", description: "Public HTTPS image URL" },
      },
      ...imageOrUrlOneOf,
    },
  },
  {
    name: "forgekit_generate_og_image",
    aliases: ["generate_og_image"],
    description:
      "Generate a 1200×630 Open Graph image URL for social previews. " +
      "Output: HTTPS URL to rendered PNG.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Primary headline (max 120 chars)" },
        description: { type: "string", description: "Subtitle (max 200 chars)" },
        template: { type: "string", enum: ["default", "gradient", "minimal"] },
      },
      required: ["title"],
    },
  },
  {
    name: "forgekit_extract_link_preview",
    aliases: ["extract_link_preview"],
    description:
      "Fetch Open Graph / Twitter Card metadata from a public URL. " +
      "Output: { title, description, image, url, siteName }.",
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", format: "uri" } },
      required: ["url"],
    },
  },
  {
    name: "forgekit_validate_json",
    aliases: ["validate_json"],
    description:
      "Validate arbitrary JSON against an optional JSON Schema. " +
      "Output: { valid: boolean, errors?: array }.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        json: { type: "object", description: "JSON value to validate" },
        schema: { type: "object", description: "Optional JSON Schema draft-07" },
      },
      required: ["json"],
    },
  },
  {
    name: "forgekit_capture_screenshot",
    aliases: ["capture_screenshot"],
    description:
      "Capture a screenshot from a URL or HTML string (async job). " +
      "Output: { jobId, status, poll } — poll job endpoint for image URL.",
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", format: "uri" },
        html: { type: "string" },
        fullPage: { type: "boolean", default: false },
        blockCookieBanners: { type: "boolean" },
        blockAds: { type: "boolean" },
        device: { type: "string", enum: ["desktop", "iphone-15", "pixel-7"] },
        selector: { type: "string" },
      },
      ...urlOrHtmlOneOf,
    },
  },
  {
    name: "forgekit_render_pdf",
    aliases: ["render_pdf"],
    description:
      "Render a PDF from a URL or HTML (async job). " +
      "Output: { jobId, status, poll }.",
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", format: "uri" },
        html: { type: "string" },
        format: { type: "string", enum: ["A4", "Letter"], default: "A4" },
      },
      ...urlOrHtmlOneOf,
    },
  },
  {
    name: "forgekit_evidence_pack",
    aliases: ["evidence_pack", "capture_evidence"],
    description:
      "Create a tamper-evident Evidence Pack for a public URL (screenshot + PDF + HTML + " +
      "signed/timestamped manifest). NOT an affidavit or court filing. " +
      "Output: { id, status, poll, verify path }. Costs 10 credits.",
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", format: "uri", description: "Public HTTPS URL to capture" },
        pack_type: {
          type: "string",
          enum: ["standard", "map"],
          default: "standard",
        },
        retention_days: {
          type: "number",
          enum: [7, 30, 90, 365],
          default: 30,
        },
        full_page: { type: "boolean", default: true },
      },
      required: ["url"],
    },
  },
  {
    name: "forgekit_ship_pack",
    aliases: ["ship_pack"],
    description:
      "Generate agent-ready discovery files (robots.txt, sitemap, llms.txt, ai.txt, manifest). " +
      "Paid via x402 or API key. Output: { robotsTxt, sitemapXml, llmsTxt, aiTxt, webManifest, faviconHints }.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Site or product name" },
        url: { type: "string", format: "uri", description: "Canonical site URL" },
        description: { type: "string" },
        logoUrl: { type: "string", format: "uri" },
      },
      required: ["name", "url"],
    },
  },
  {
    name: "forgekit_ship_verify",
    aliases: ["ship_verify"],
    description:
      "Score a live URL for agent-readiness (v1 rubric, 8 checks). " +
      "Output: { url, score, grade, checks[] }.",
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", format: "uri" } },
      required: ["url"],
    },
  },
  {
    name: "forgekit_ship_verify_v2",
    aliases: ["ship_verify_v2"],
    description:
      "Categorized v2 agent-readiness audit (6 categories, site-type-aware, CrUX). " +
      "Output: { url, score, maxScore, grade, siteType, categories[], version: 2 }.",
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: { url: { type: "string", format: "uri" } },
      required: ["url"],
    },
  },
  {
    name: "forgekit_ship_bundle",
    aliases: ["ship_bundle"],
    description:
      "Ship bundle: generate pack + live audit + certificate image in one call. " +
      "Output: { pack, liveAudit, certificate, meta }.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        url: { type: "string", format: "uri" },
        description: { type: "string" },
        logoUrl: { type: "string", format: "uri" },
        certificateTitle: { type: "string" },
      },
      required: ["name", "url"],
    },
  },
  {
    name: "forgekit_allocate_money",
    aliases: ["allocate_money"],
    description:
      "Split a decimal money total by weights (largest remainder). " +
      "Output: { parts: string[] } summing exactly to total.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        total: { type: "string", description: 'Decimal string e.g. "100.00"' },
        weights: { type: "array", items: { type: "number" } },
        decimals: { type: "number", default: 2 },
      },
      required: ["total", "weights"],
    },
  },
  {
    name: "forgekit_business_days_add",
    aliases: ["business_days"],
    description:
      "Add N business days to a start date (mode: add). Use forgekit_business_days_count to count between dates.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        start: { type: "string", format: "date", description: "YYYY-MM-DD" },
        n: { type: "number", description: "Business days to add (positive integer)" },
        country: { type: "string", enum: ["US", "GB", "DE", "CA", "AU"], default: "US" },
        extraHolidays: { type: "array", items: { type: "string", format: "date" } },
      },
      required: ["start", "n"],
    },
  },
  {
    name: "forgekit_business_days_count",
    description:
      "Count business days between start and end (inclusive/exclusive per country rules). " +
      "Output: { count: number }.",
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: "object",
      properties: {
        start: { type: "string", format: "date" },
        end: { type: "string", format: "date" },
        country: { type: "string", enum: ["US", "GB", "DE", "CA", "AU"], default: "US" },
        extraHolidays: { type: "array", items: { type: "string", format: "date" } },
      },
      required: ["start", "end"],
    },
  },
];

export const MCP_TOOL_NAME_MAP = new Map<string, string>(
  MCP_TOOLS.flatMap((tool) => [
    [tool.name, tool.name],
    ...(tool.aliases ?? []).map((alias) => [alias, tool.name] as const),
  ]),
);

export function resolveMcpToolName(name: string): string {
  return MCP_TOOL_NAME_MAP.get(name) ?? name;
}

/** Tools exposed in tools/list (strip internal aliases field). */
export function listMcpToolsForDiscovery() {
  return MCP_TOOLS.map(({ aliases: _a, ...tool }) => tool);
}
