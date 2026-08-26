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
    description: "Capture a screenshot of a URL (async job)",
    inputSchema: {
      type: "object",
      properties: { url: { type: "string" } },
      required: ["url"],
    },
  },
];

export async function GET() {
  return Response.json({
    name: "forgekit",
    version: "1.0.0",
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

async function callTool(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case "generate_qr": {
      const res = await fetch(`${APP_URL}/api/v1/qr`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });
      return res.ok ? "QR code generated" : await res.text();
    }
    case "generate_og_image": {
      const title = String(args.title ?? "");
      const desc = args.description ? `&description=${encodeURIComponent(String(args.description))}` : "";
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
        body: JSON.stringify({ url: args.url }),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    default:
      return `Unknown tool: ${name}`;
  }
}
