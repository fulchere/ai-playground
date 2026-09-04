import {
  CREDIT_WEIGHTS,
  type OperationType,
} from "@/lib/pricing";
import { X402_PRICES } from "@/lib/x402/prices";

export type ApiCategory = "media" | "shipping" | "compute" | "discovery";

export type ApiCatalogEntry = {
  operation: OperationType | "discovery";
  label: string;
  endpoint: string;
  category: ApiCategory;
  creditWeight: number | null;
  x402Price: string;
  x402PriceMicro: number;
};

/** Parse "$0.001" → 1000 micro-USDC (6 decimals). */
export function parseUsdcPriceToMicro(price: string): number {
  const n = Number(price.replace(/^\$/, ""));
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 1_000_000);
}

export const DISCOVERY_CATALOG_ENTRY: ApiCatalogEntry = {
  operation: "discovery",
  label: "API discovery",
  endpoint: "/api",
  category: "discovery",
  creditWeight: null,
  x402Price: X402_PRICES.qr,
  x402PriceMicro: parseUsdcPriceToMicro(X402_PRICES.qr),
};

const CATALOG_META: Array<{
  operation: OperationType;
  label: string;
  endpoint: string;
  category: ApiCategory;
}> = [
  { operation: "screenshot", label: "Screenshot", endpoint: "/api/v1/screenshot", category: "media" },
  { operation: "pdf", label: "PDF", endpoint: "/api/v1/pdf", category: "media" },
  { operation: "og", label: "OG Image", endpoint: "/api/v1/og", category: "media" },
  { operation: "qr", label: "QR Code", endpoint: "/api/v1/qr", category: "media" },
  { operation: "qrDecode", label: "QR Decode", endpoint: "/api/v1/qr/decode", category: "media" },
  { operation: "linkPreview", label: "Link Preview", endpoint: "/api/v1/link-preview", category: "shipping" },
  { operation: "shipPack", label: "ShipPack", endpoint: "/api/v1/ship-pack", category: "shipping" },
  { operation: "shipVerify", label: "ShipVerify", endpoint: "/api/v1/ship-verify", category: "shipping" },
  { operation: "shipBundle", label: "Ship Bundle", endpoint: "/api/v1/ship-bundle", category: "shipping" },
  { operation: "shipBundlePremium", label: "Ship Bundle Premium", endpoint: "/api/v1/ship-bundle-premium", category: "shipping" },
  { operation: "evidencePack", label: "Evidence Pack", endpoint: "/api/v1/evidence-packs", category: "media" },
  { operation: "jsonValidate", label: "JSON Validate", endpoint: "/api/v1/json/validate", category: "compute" },
  { operation: "moneyAllocate", label: "Money Allocate", endpoint: "/api/v1/compute/money/allocate", category: "compute" },
  { operation: "businessDays", label: "Business Days", endpoint: "/api/v1/compute/business-days", category: "compute" },
];

export const API_CATALOG: ApiCatalogEntry[] = CATALOG_META.map((m) => {
  const x402Price = X402_PRICES[m.operation];
  return {
    ...m,
    creditWeight: CREDIT_WEIGHTS[m.operation],
    x402Price,
    x402PriceMicro: parseUsdcPriceToMicro(x402Price),
  };
});

export function getCatalogEntry(
  operation: OperationType | "discovery",
): ApiCatalogEntry | undefined {
  if (operation === "discovery") return DISCOVERY_CATALOG_ENTRY;
  return API_CATALOG.find((e) => e.operation === operation);
}

export function formatUsdcMicro(micro: number): string {
  return `$${(micro / 1_000_000).toFixed(micro < 10_000 ? 4 : 3)}`;
}
