/** USDC prices for x402-paid routes (must stay in sync with agent.json / llms.txt). */
export const X402_PRICES = {
  qr: "$0.001",
  og: "$0.003",
  linkPreview: "$0.002",
  jsonValidate: "$0.002",
  screenshot: "$0.01",
  pdf: "$0.025",
  shipPack: "$0.01",
  shipVerify: "$0.03",
  moneyAllocate: "$0.003",
  businessDays: "$0.005",
  qrDecode: "$0.002",
} as const;
