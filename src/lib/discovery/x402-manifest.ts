import { API_CATALOG } from "@/lib/api/catalog";
import { APP_URL } from "@/lib/seo/constants";

const NETWORK = "eip155:8453";
const OWNER = {
  name: "ForgeKit",
  url: APP_URL,
  contact: "forgekitagentic@agentmail.to",
};

export function buildX402Manifest() {
  return {
    version: "1.0",
    name: "ForgeKit",
    description:
      "Developer utility APIs with x402 USDC micropayments on Base. Screenshots, PDFs, OG, QR, and more.",
    url: APP_URL,
    network: NETWORK,
    currency: "USDC",
    owner: OWNER,
    services: API_CATALOG.map((entry) => ({
      name: entry.label,
      endpoint: `${APP_URL}${entry.endpoint}`,
      method: "POST",
      price_usdc: entry.x402Price.replace(/^\$/, ""),
      network: NETWORK,
      owner: OWNER.contact,
      category: entry.category,
    })),
    docs: `${APP_URL}/docs`,
    agent_manifest: `${APP_URL}/.well-known/agent.json`,
    openapi: `${APP_URL}/openapi.json`,
  };
}
