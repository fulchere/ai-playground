import { extractApiKey } from "@/lib/api/auth";
import {
  OAUTH_PROTECTED_RESOURCE_URL,
  WWW_AUTHENTICATE_RESOURCE_METADATA,
} from "@/lib/discovery/auth-md";
import {
  listMcpToolsForDiscovery,
  MCP_TOOLS,
  resolveMcpToolName,
} from "@/lib/mcp/tools";
import { MCP_SERVER_VERSION } from "@/lib/mcp/server-card";
import {
  executePaidMcpTool,
  hasMcpPaymentMeta,
  isX402Configured,
  MCP_PAID_TOOLS,
} from "@/lib/mcp/x402-tools";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const MCP_ORIGIN = "mcp";

const UNAUTH_HEADERS: HeadersInit = {
  "WWW-Authenticate": WWW_AUTHENTICATE_RESOURCE_METADATA,
  Link: `<${OAUTH_PROTECTED_RESOURCE_URL}>; rel="oauth-protected-resource"`,
};

function hasMcpAuth(request: Request, meta?: Record<string, unknown>): boolean {
  if (extractApiKey(request)) return true;
  const h = request.headers;
  if (
    h.get("PAYMENT-SIGNATURE") ||
    h.get("PAYMENT-REQUIRED") ||
    h.get("X-PAYMENT")
  ) {
    return true;
  }
  return hasMcpPaymentMeta(meta);
}

function unauthorizedResponse(id: unknown): Response {
  return Response.json(
    {
      jsonrpc: "2.0",
      id: id ?? null,
      error: { code: -32001, message: "Unauthorized" },
    },
    { status: 401, headers: UNAUTH_HEADERS },
  );
}

export async function GET() {
  return Response.json({
    name: "forgekit",
    version: MCP_SERVER_VERSION,
    protocol: "mcp",
    transport: "streamable-http",
    tools: listMcpToolsForDiscovery(),
    endpoint: `${APP_URL}/mcp`,
    documentation: `${APP_URL}/docs`,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { method, params } = body as {
    method?: string;
    id?: unknown;
    params?: {
      name?: string;
      arguments?: Record<string, unknown>;
      _meta?: Record<string, unknown>;
    };
  };

  const publicMethods = new Set(["tools/list", "notifications/initialized"]);

  if (
    !publicMethods.has(method ?? "") &&
    !hasMcpAuth(request, params?._meta)
  ) {
    return unauthorizedResponse(body.id);
  }

  if (method === "tools/list") {
    return Response.json({
      jsonrpc: "2.0",
      id: body.id ?? 1,
      result: { tools: listMcpToolsForDiscovery() },
    });
  }

  if (method === "notifications/initialized") {
    return Response.json({
      jsonrpc: "2.0",
      id: body.id ?? null,
      result: {},
    });
  }

  if (method === "tools/call" && params?.name) {
    const canonical = resolveMcpToolName(params.name);
    const authHeader = request.headers.get("Authorization");
    const hasApiKey = Boolean(extractApiKey(request));
    const isPaid = Boolean(MCP_PAID_TOOLS[canonical]);

    if (isPaid && !hasApiKey && isX402Configured()) {
      const paid = await executePaidMcpTool(
        canonical,
        params.arguments ?? {},
        params._meta,
      );
      return Response.json({
        jsonrpc: "2.0",
        id: body.id ?? 1,
        result: paid,
      });
    }

    const result = await callTool(
      canonical,
      params.arguments ?? {},
      authHeader,
    );
    return Response.json({
      jsonrpc: "2.0",
      id: body.id ?? 1,
      result: { content: [{ type: "text", text: result }] },
    });
  }

  if (method === "initialize") {
    return Response.json({
      jsonrpc: "2.0",
      id: body.id ?? 1,
      result: {
        protocolVersion: "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "ForgeKit", version: MCP_SERVER_VERSION },
      },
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
  authHeader: string | null,
): Promise<string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-ForgeKit-Origin": MCP_ORIGIN,
  };
  if (authHeader) headers.Authorization = authHeader;

  switch (name) {
    case "forgekit_generate_qr": {
      const res = await fetch(`${APP_URL}/api/v1/qr`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return res.ok ? "QR code generated" : await res.text();
    }
    case "forgekit_decode_qr": {
      const res = await fetch(`${APP_URL}/api/v1/qr/decode`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_generate_og_image": {
      const title = String(args.title ?? "");
      const desc = args.description
        ? `&description=${encodeURIComponent(String(args.description))}`
        : "";
      return `OG image: ${APP_URL}/api/v1/og?title=${encodeURIComponent(title)}${desc}`;
    }
    case "forgekit_extract_link_preview": {
      const res = await fetch(`${APP_URL}/api/v1/link-preview`, {
        method: "POST",
        headers,
        body: JSON.stringify({ url: args.url }),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_validate_json": {
      const res = await fetch(`${APP_URL}/api/v1/json/validate`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_capture_screenshot": {
      const res = await fetch(`${APP_URL}/api/v1/screenshot`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_render_pdf": {
      const res = await fetch(`${APP_URL}/api/v1/pdf`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_evidence_pack": {
      const res = await fetch(`${APP_URL}/api/v1/evidence-packs`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_ship_pack": {
      const res = await fetch(`${APP_URL}/api/v1/ship-pack`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_ship_verify": {
      const res = await fetch(`${APP_URL}/api/v1/ship-verify`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_ship_verify_v2": {
      const res = await fetch(`${APP_URL}/api/v2/ship-verify`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_ship_bundle": {
      const res = await fetch(`${APP_URL}/api/v1/ship-bundle`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_allocate_money": {
      const res = await fetch(`${APP_URL}/api/v1/compute/money/allocate`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_business_days_add": {
      const res = await fetch(`${APP_URL}/api/v1/compute/business-days`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    case "forgekit_business_days_count": {
      const res = await fetch(`${APP_URL}/api/v1/compute/business-days`, {
        method: "POST",
        headers,
        body: JSON.stringify({ ...args, n: undefined }),
      });
      return JSON.stringify(await res.json(), null, 2);
    }
    default:
      return `Unknown tool: ${name}`;
  }
}

// Re-export for server-card sync checks
void MCP_TOOLS;
