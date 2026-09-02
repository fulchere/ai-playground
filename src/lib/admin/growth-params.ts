export const GROWTH_VISIT_PAGE_SIZE = 50;
export const GROWTH_API_KEY_PAGE_SIZE = 50;

/** Parse days query: 1–365, or 0 for all time. Default 30. */
export function parseGrowthDays(searchParams: URLSearchParams): number {
  const raw = searchParams.get("days");
  if (raw === null || raw === "") return 30;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0) return 30;
  if (n === 0) return 0;
  return Math.min(365, Math.max(1, n));
}

export function parseGrowthLimit(searchParams: URLSearchParams): number {
  const limitRaw = Number.parseInt(searchParams.get("limit") ?? "15", 10);
  return Number.isFinite(limitRaw)
    ? Math.min(50, Math.max(1, limitRaw))
    : 15;
}

export function parseGrowthOffset(
  searchParams: URLSearchParams,
  param: string,
): number {
  const raw = Number.parseInt(searchParams.get(param) ?? "0", 10);
  return Number.isFinite(raw) ? Math.max(0, raw) : 0;
}
