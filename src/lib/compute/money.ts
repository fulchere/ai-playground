/**
 * Deterministic money allocation (largest remainder) in minor units.
 * Avoids float drift agents introduce with LLM arithmetic.
 */

export type MoneyAllocateResult = {
  parts: string[];
  sum: string;
  minorUnits: number[];
  totalMinor: number;
  decimals: number;
};

function toMinor(total: string, decimals: number): number {
  const [whole, frac = ""] = total.split(".");
  const padded = (frac + "0".repeat(decimals)).slice(0, decimals);
  return Number(whole) * 10 ** decimals + (padded ? Number(padded) : 0);
}

function fromMinor(minor: number, decimals: number): string {
  if (decimals === 0) return String(minor);
  const neg = minor < 0;
  const abs = Math.abs(minor);
  const whole = Math.floor(abs / 10 ** decimals);
  const frac = String(abs % 10 ** decimals).padStart(decimals, "0");
  return `${neg ? "-" : ""}${whole}.${frac}`;
}

/** Split `total` by relative weights so parts sum exactly (largest remainder). */
export function allocateMoney(
  total: string,
  weights: number[],
  decimals = 2,
): MoneyAllocateResult {
  const totalMinor = toMinor(total, decimals);
  const weightSum = weights.reduce((a, b) => a + b, 0);
  if (weightSum <= 0) throw new Error("weights must sum to a positive number");

  const raw = weights.map((w) => (totalMinor * w) / weightSum);
  const floors = raw.map((r) => Math.floor(r));
  let remainder = totalMinor - floors.reduce((a, b) => a + b, 0);

  const order = raw
    .map((r, i) => ({ i, frac: r - floors[i] }))
    .sort((a, b) => b.frac - a.frac);

  const minorUnits = [...floors];
  for (const { i } of order) {
    if (remainder <= 0) break;
    minorUnits[i] += 1;
    remainder -= 1;
  }

  return {
    parts: minorUnits.map((m) => fromMinor(m, decimals)),
    sum: fromMinor(totalMinor, decimals),
    minorUnits,
    totalMinor,
    decimals,
  };
}
