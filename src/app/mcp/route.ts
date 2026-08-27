const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const TOOLS = [
  {
    name: "generate_qr",
    description: "Generate a QR code for the given data",
    inputSchema: {
      type: "object",
      properties: {
        data: { type: "string", description: "Data to encode" },
        size: { type: "number", default: 256 },
      },
      required: ["data"],
    },
  },
  {
    name: "decode_qr",
    description: "Decode a QR code from imageBase64 or imageUrl",
    inputSchema: {
      type: "object",
      properties: {
        imageBase64: { type: "string" },
        imageUrl: { type: "string" },
      },
    },
  },
  {
    name: "generate_og_image",
    description: "Generate an Open Graph image URL",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
      },
      required: ["title"],
    },
  },
  {
    name: "extract_link_preview",
    description: "Extract Open Graph metadata from a URL",
    inputSchema: {
      type: "object",
      properties: { url: { type: "string" } },
      required: ["url"],
    },
  },
  {
    name: "validate_json",
    description: "Validate JSON against an optional JSON Schema",
    inputSchema: {
      type: "object",
      properties: {
        json: { type: "object" },
        schema: { type: "object" },
      },
      required: ["json"],
    },
  },
  {
    name: "capture_screenshot",
    description:
      "Capture a screenshot from url or html. Supports blockCookieBanners, blockAds, device, selector.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string" },
        html: { type: "string" },
        fullPage: { type: "boolean" },
        blockCookieBanners: { type: "boolean" },
        blockAds: { type: "boolean" },
        device: { type: "string", enum: ["desktop", "iphone-15", "pixel-7"] },
        selector: { type: "string" },
      },
    },
  },
  {
    name: "render_pdf",
    description: "Render a PDF from url or html (async job)",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string" },
        html: { type: "string" },
        format: { type: "string", enum: ["A4", "Letter"] },
      },
    },
  },
  {
    name: "ship_pack",
    description: "Generate robots.txt, sitemap, llms.txt, ai.txt, and web manifest for a site",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        url: { type: "string" },
        description: { type: "string" },
        logoUrl: { type: "string" },
      },
      required: ["name", "url"],
    },
  },
  {
    name: "ship_verify",
    description: "Score a published URL for OG/robots/llms/SEO agent-readiness",
    inputSchema: {
      type: "object",
      properties: { url: { type: "string" } },
      required: ["url"],
    },
  },
  {
    name: "allocate_money",
    description: "Split a money total by weights so parts sum exactly (largest remainder)",
    inputSchema: {
      type: "object",
      properties: {
        total: { type: "string" },
        weights: { type: "array", items: { type: "number" } },
        decimals: { type: "number" },
      },
      required: ["total", "weights"],
    },
  },
  {
    name: "business_days",
    description: "Add N business days or count between two dates (US/GB/DE/CA/AU holidays)",
    inputSchema: {
      type: "object",
      properties: {
        start: { type: "string" },
        n: { type: "number" },
        end: { type: "string" },
        country: { type: "string" },
        extraHolidays: { type: "array", items: { type: "string" } },
      },
      required: ["start"],
    },
  },
];

export async function GET() {
  return Response.json({
    name: "forgekit",
    version: "1.1.0",
    protocol: "mcp",
    transport: "streamable-http",
    tools: TOOLS,
    endpoint: `${APP_URL}/mcp`,
    documentation: `${APP_URL}/docs`,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { method, params } = body as {
    method?: string;
    params?: { name?: string; arguments?: Record<string, unknown> };
  };

  if (method === "tools/list") {
    return Response.json({
      jsonrpc: "2.0",
      id: body.id ?? 1,
      result: { tools: TOOLS },
    });
  }

  if (method === "tools/call" && params?.name) {
    const result = await callTool(params.name, params.arguments ?? {});
    return Response.json({
      jsonrpc: "2.0",
      id: body.id ?? 1,
      result: { content: [{ type: "text", text: result }] },
    });
  }

  return Response.json({
    jsonrpc: "2.0",
    id: body.id ?? 1,
    error: { code: -32601, message: "Method not found" },
  });
}

async function callTool(
  name: string,
  args: Record<string, unknown>,
): Promise<string> {
  switch (name) {
    case "generate_qr": {
      const res = await fetch(`${APP_URL}/api/v1/qr`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return res.ok ? "QR code generated" : await res.text();
    }
    case "decode_qr": {
      const res = await fetch(`${APP_URL}/api/v1/qr/decode`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "generate_og_image": {
      const title = String(args.title ?? "");
      const desc = args.description
        ? `&description=${encodeURIComponent(String(args.description))}`
        : "";
      return `OG image: ${APP_URL}/api/v1/og?title=${encodeURIComponent(title)}${desc}`;
    }
    case "extract_link_preview": {
      const res = await fetch(`${APP_URL}/api/v1/link-preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: args.url }),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "validate_json": {
      const res = await fetch(`${APP_URL}/api/v1/json/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "capture_screenshot": {
      const res = await fetch(`${APP_URL}/api/v1/screenshot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "render_pdf": {
      const res = await fetch(`${APP_URL}/api/v1/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "ship_pack": {
      const res = await fetch(`${APP_URL}/api/v1/ship-pack`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "ship_verify": {
      const res = await fetch(`${APP_URL}/api/v1/ship-verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "allocate_money": {
      const res = await fetch(`${APP_URL}/api/v1/compute/money/allocate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "business_days": {
      const res = await fetch(`${APP_URL}/api/v1/compute/business-days`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    default:
      return `Unknown tool: ${name}`;
  }
}
