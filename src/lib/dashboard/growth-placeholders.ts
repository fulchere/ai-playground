import { API_CATALOG } from "@/lib/api/catalog";
import type { CatalogMetricRow } from "@/components/dashboard/GrowthApiCatalogTable";

export const EMPTY_SUMMARY = {
  signups: 0,
  uniqueActive: 0,
  distinctActiveUsers: 0,
  uniqueOperations: 0,
  avgSignupsPerDay: 0,
  periodDays: 0,
};

export const EMPTY_VISIT_SUMMARY = {
  pageviews: 0,
  uniqueVisitors: 0,
  convertedVisitors: 0,
  unconvertedVisitors: 0,
  conversionPct: 0,
};

export const EMPTY_X402_SUMMARY = {
  challenges: 0,
  settled: 0,
  failed: 0,
  usdcMicro: 0,
  conversionPct: null as number | null,
};

export const EMPTY_X402_DISCOVERY = {
  challenges: 0,
  settled: 0,
  failed: 0,
};

export const PLACEHOLDER_CATALOG_ROWS: CatalogMetricRow[] = API_CATALOG.map(
  (entry) => ({
    operation: entry.operation,
    label: entry.label,
    endpoint: entry.endpoint,
    category: entry.category,
    creditWeight: entry.creditWeight,
    x402Price: entry.x402Price,
    apiKeyCalls: 0,
    creditsUsed: 0,
    uniqueUsers: 0,
    x402Challenges: 0,
    x402Settled: 0,
    x402Failed: 0,
    x402UsdcMicro: 0,
    conversionPct: null,
    lifetimeCalls: 0,
  }),
);

export const EMPTY_RENDER_JOBS = {
  screenshot: { pending: 0, processing: 0, completed: 0, failed: 0 },
  pdf: { pending: 0, processing: 0, completed: 0, failed: 0 },
};

export const EMPTY_RENDER_JOB_FAILURES = {
  recent: [] as Array<{
    id: string;
    type: "screenshot" | "pdf";
    createdAt: string;
    target: string;
    error: string;
  }>,
  byError: [] as Array<{
    error: string;
    count: number;
    screenshot: number;
    pdf: number;
  }>,
};

export const EMPTY_API_KEYS_SUMMARY = {
  keysCreated: 0,
  keysRevoked: 0,
  activeKeys: 0,
  neverUsedKeys: 0,
  dormantKeys30d: 0,
  keysUsedInWindow: 0,
  secretKeys: 0,
  publishableKeys: 0,
  usersWithKeys: 0,
  distinctActiveCallers: 0,
  avgKeysPerUser: 0,
  medianHoursSignupToKey: null as number | null,
  medianHoursKeyToFirstCall: null as number | null,
  medianHoursSignupToFirstCall: null as number | null,
};

export const EMPTY_ACTIVATION_FUNNEL = {
  signups: 0,
  withKey: 0,
  withFirstCall: 0,
  blockedNoKey: 0,
  signupToKeyPct: 0,
  keyToCallPct: 0,
  signupToCallPct: 0,
};
