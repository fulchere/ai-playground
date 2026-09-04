import { CREDIT_WEIGHTS, PAYG_USD_PER_CREDIT, type OperationType } from "@/lib/pricing";

/** CDP facilitator rejects settlements below $0.001 (amount_too_low). */
const CDP_X402_MIN_USD = 0.001;

function priceFor(op: OperationType): string {
  const usd = Math.max(
    CREDIT_WEIGHTS[op] * PAYG_USD_PER_CREDIT,
    CDP_X402_MIN_USD,
  );
  if (usd < 0.01) return `$${usd.toFixed(3)}`;
  return `$${usd.toFixed(2)}`;
}

/** USDC prices for x402-paid routes (derived from CREDIT_WEIGHTS × PAYG_USD_PER_CREDIT). */
export const X402_PRICES = {
  qr: priceFor("qr"),
  og: priceFor("og"),
  linkPreview: priceFor("linkPreview"),
  jsonValidate: priceFor("jsonValidate"),
  screenshot: priceFor("screenshot"),
  pdf: priceFor("pdf"),
  shipPack: priceFor("shipPack"),
  shipVerify: priceFor("shipVerify"),
  shipBundle: priceFor("shipBundle"),
  shipBundlePremium: priceFor("shipBundlePremium"),
  moneyAllocate: priceFor("moneyAllocate"),
  businessDays: priceFor("businessDays"),
  qrDecode: priceFor("qrDecode"),
  evidencePack: priceFor("evidencePack"),
} as const;
