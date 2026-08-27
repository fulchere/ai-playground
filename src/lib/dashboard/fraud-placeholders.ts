export const EMPTY_FRAUD_SUMMARY = {
  blockedTotal: 0,
  blockedLast24h: 0,
  blockedLast7d: 0,
  topReasons: [] as { reason: string; count: number }[],
  creditsPrevented: 0,
  blockRatePercent: 0,
};

export type FraudSummaryDisplay = typeof EMPTY_FRAUD_SUMMARY;
