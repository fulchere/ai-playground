import type { OperationType } from "@/lib/pricing";
import { X402_PRICES } from "@/lib/x402/prices";
import {
  getX402ResourceServer,
  getX402PayTo,
  getX402Network,
  isX402Configured,
} from "@/lib/x402/server";
import {
  createPaymentWrapper,
  extractPaymentFromMeta,
  MCP_PAYMENT_META_KEY,
  type MCPRequestParamsWithMeta,
} from "@x402/mcp";
import { buildShipPack, verifyShip } from "@/lib/ship/pack";
import { runShipBundle } from "@/lib/ship/bundle";
import { verifyShipV2 } from "@/lib/ship/verify-v2";
import { shipBundleSchema, shipPackSchema, shipVerifySchema } from "@/lib/schemas/api";

export const MCP_PAID_TOOLS: Record<
  string,
  { operation: OperationType; price: string; description: string }
> = {
  forgekit_ship_pack: {
    operation: "shipPack",
    price: X402_PRICES.shipPack,
    description: "Generate agent-ready discovery file pack",
  },
  forgekit_ship_verify: {
    operation: "shipVerify",
    price: X402_PRICES.shipVerify,
    description: "Score live URL for agent-readiness (v1)",
  },
  forgekit_ship_verify_v2: {
    operation: "shipVerify",
    price: X402_PRICES.shipVerify,
    description: "Categorized v2 agent-readiness audit",
  },
  forgekit_ship_bundle: {
    operation: "shipBundle",
    price: X402_PRICES.shipBundle,
    description: "Pack + live audit + certificate",
  },
};

type PaidHandlerResult = {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
};

async function buildAccepts(operation: OperationType, price: string) {
  const server = await getX402ResourceServer();
  const payTo = getX402PayTo();
  if (!payTo) throw new Error("x402 not configured");
  return server.buildPaymentRequirements({
    scheme: "exact",
    network: getX402Network(),
    payTo,
    price,
  });
}

function jsonResult(data: unknown): PaidHandlerResult {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
  };
}

const DIRECT_HANDLERS: Record<
  string,
  (args: Record<string, unknown>) => Promise<PaidHandlerResult>
> = {
  forgekit_ship_pack: async (args) => {
    const parsed = shipPackSchema.safeParse(args);
    if (!parsed.success) {
      return { content: [{ type: "text", text: parsed.error.message }], isError: true };
    }
    return jsonResult(buildShipPack(parsed.data));
  },
  forgekit_ship_verify: async (args) => {
    const parsed = shipVerifySchema.safeParse(args);
    if (!parsed.success) {
      return { content: [{ type: "text", text: parsed.error.message }], isError: true };
    }
    return jsonResult(await verifyShip(parsed.data.url));
  },
  forgekit_ship_verify_v2: async (args) => {
    const parsed = shipVerifySchema.safeParse(args);
    if (!parsed.success) {
      return { content: [{ type: "text", text: parsed.error.message }], isError: true };
    }
    return jsonResult(await verifyShipV2(parsed.data.url));
  },
  forgekit_ship_bundle: async (args) => {
    const parsed = shipBundleSchema.safeParse(args);
    if (!parsed.success) {
      return { content: [{ type: "text", text: parsed.error.message }], isError: true };
    }
    return jsonResult(await runShipBundle(parsed.data));
  },
};

const wrapperCache = new Map<string, ReturnType<typeof createPaymentWrapper>>();

async function getPaidWrapper(toolName: string) {
  const cached = wrapperCache.get(toolName);
  if (cached) return cached;

  const config = MCP_PAID_TOOLS[toolName];
  if (!config) return null;

  const server = await getX402ResourceServer();
  const accepts = await buildAccepts(config.operation, config.price);
  const wrapper = createPaymentWrapper(server, {
    accepts,
    resource: {
      url: `mcp://tool/${toolName}`,
      description: config.description,
      mimeType: "application/json",
    },
  });
  wrapperCache.set(toolName, wrapper);
  return wrapper;
}

export async function executePaidMcpTool(
  toolName: string,
  args: Record<string, unknown>,
  meta?: Record<string, unknown>,
): Promise<{
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
  _meta?: Record<string, unknown>;
}> {
  const handler = DIRECT_HANDLERS[toolName];
  if (!handler) {
    return { content: [{ type: "text", text: `Unknown paid tool: ${toolName}` }], isError: true };
  }

  const wrapper = await getPaidWrapper(toolName);
  if (!wrapper) {
    return { content: [{ type: "text", text: "Payment wrapper unavailable" }], isError: true };
  }

  const params: MCPRequestParamsWithMeta = {
    name: toolName,
    arguments: args,
    _meta: meta as MCPRequestParamsWithMeta["_meta"],
  };

  const paidCallback = wrapper(async (a) => handler(a as Record<string, unknown>));
  const result = await paidCallback(args, { _meta: params._meta });
  return result;
}

export function hasMcpPaymentMeta(meta?: Record<string, unknown>): boolean {
  return Boolean(meta && MCP_PAYMENT_META_KEY in meta);
}

export { extractPaymentFromMeta, isX402Configured };
