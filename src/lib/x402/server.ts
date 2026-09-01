import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import type { RouteConfig } from "@x402/core/server";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import {
  bazaarResourceServerExtension,
  declareDiscoveryExtension,
  type DeclareDiscoveryExtensionInput,
} from "@x402/extensions/bazaar";
import type { ApiAuthContext } from "@/lib/api/auth";
import { APP_URL } from "@/lib/seo/constants";

const DEFAULT_MAINNET_FACILITATOR = "https://facilitator.payai.network";
const DEFAULT_TESTNET_FACILITATOR = "https://x402.org/facilitator";
const CDP_FACILITATOR = "https://api.cdp.coinbase.com/platform/v2/x402";

export const X402_AGENT_AUTH: ApiAuthContext = {
  userId: "x402-agent",
  apiKeyId: null,
  accountType: "paid",
  watermark: false,
  stripeCustomerId: null,
  creditBalance: Infinity,
  freeCreditsRemaining: 0,
  availableCredits: Infinity,
  autoRefillEnabled: false,
  keyType: "secret",
  allowedOrigins: [],
};

export function getX402Network(): `${string}:${string}` {
  const network = process.env.X402_NETWORK?.trim();
  return (network || "eip155:8453") as `${string}:${string}`;
}

export function getX402PayTo(): `0x${string}` | null {
  const addr = process.env.X402_PAY_TO_ADDRESS?.trim();
  if (!addr || !/^0x[a-fA-F0-9]{40}$/.test(addr)) return null;
  return addr as `0x${string}`;
}

export function isX402Configured(): boolean {
  return Boolean(getX402PayTo());
}

function resolveFacilitatorUrl(network: string): string {
  const override = process.env.X402_FACILITATOR_URL?.trim();
  if (override) return override;
  if (network === "eip155:84532") return DEFAULT_TESTNET_FACILITATOR;
  if (
    process.env.CDP_API_KEY_ID?.trim() &&
    process.env.CDP_API_KEY_SECRET?.trim()
  ) {
    return CDP_FACILITATOR;
  }
  return DEFAULT_MAINNET_FACILITATOR;
}

let cachedServer: x402ResourceServer | null = null;
let cachedKey = "";
let serverPromise: Promise<x402ResourceServer> | null = null;

async function buildFacilitator(
  facilitatorUrl: string,
): Promise<HTTPFacilitatorClient> {
  const cdpId = process.env.CDP_API_KEY_ID?.trim();
  const cdpSecret = process.env.CDP_API_KEY_SECRET?.trim();
  const useCdp =
    Boolean(cdpId && cdpSecret) &&
    (facilitatorUrl === CDP_FACILITATOR ||
      facilitatorUrl.includes("cdp.coinbase.com"));

  if (useCdp) {
    const { createCdpFacilitatorClient } = await import(
      "@coinbase/cdp-sdk/x402"
    );
    return createCdpFacilitatorClient({
      apiKeyId: cdpId,
      apiKeySecret: cdpSecret,
      baseUrl: facilitatorUrl,
    });
  }

  return new HTTPFacilitatorClient({ url: facilitatorUrl });
}

export async function getX402ResourceServer(): Promise<x402ResourceServer> {
  const network = getX402Network();
  const facilitatorUrl = resolveFacilitatorUrl(network);
  const cdpId = process.env.CDP_API_KEY_ID?.trim() ?? "";
  const cacheKey = `${network}|${facilitatorUrl}|${cdpId}`;

  if (cachedServer && cachedKey === cacheKey) return cachedServer;

  if (!serverPromise || cachedKey !== cacheKey) {
    cachedKey = cacheKey;
    serverPromise = (async () => {
      const facilitator = await buildFacilitator(facilitatorUrl);
      cachedServer = new x402ResourceServer(facilitator)
        .register(network, new ExactEvmScheme())
        .registerExtension(bazaarResourceServerExtension);
      return cachedServer;
    })();
  }

  return serverPromise;
}

export function x402RouteConfig(opts: {
  price: string;
  description: string;
  mimeType?: string;
  discovery?: DeclareDiscoveryExtensionInput;
}): RouteConfig {
  const payTo = getX402PayTo();
  if (!payTo) {
    throw new Error(
      "X402_PAY_TO_ADDRESS is not set or invalid (expected 0x + 40 hex chars)",
    );
  }

  const config: RouteConfig = {
    accepts: {
      scheme: "exact",
      price: opts.price,
      network: getX402Network(),
      payTo,
    },
    description: opts.description.slice(0, 500),
    mimeType: opts.mimeType ?? "application/json",
  };

  if (opts.discovery) {
    config.extensions = declareDiscoveryExtension(opts.discovery);
  }

  return config;
}
