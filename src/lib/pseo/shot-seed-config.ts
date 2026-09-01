/** Shot seed worker concurrency and Browserless limits. */

const DEFAULT_PLAN_LIMIT = Number(process.env.BROWSERLESS_CONCURRENCY_LIMIT ?? "5");

export const SHOT_SEED_CONFIG = {
  advisoryLockKey: 867530901,
  globalConcurrency: Math.max(
    1,
    Math.floor(DEFAULT_PLAN_LIMIT * 0.8),
  ),
  perHostConcurrency: 2,
  batchSizePerCron: 40,
  maxRetries: 3,
  retryBackoffMs: [2000, 4000, 8000] as const,
  browserlessTimeoutMs: 25_000,
  staleLockMinutes: 30,
  jitterMs: { min: 200, max: 800 },
} as const;

export type ShotSeedTier = "T0" | "T1" | "T2" | "T3" | "T4";

export function decideShotSeedBulkTier(indexRate: number | null): ShotSeedTier {
  if (indexRate === null) return "T0";
  if (indexRate >= 0.7) return "T3";
  if (indexRate >= 0.5) return "T2";
  return "T0";
}

export function randomJitterMs(): number {
  const { min, max } = SHOT_SEED_CONFIG.jitterMs;
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function hostFromUrl(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "unknown";
  }
}
