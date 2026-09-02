/**
 * Shared benchmark aggregation helpers (matrix + promote + regression gate).
 */

export function percentile(sorted, p) {
  if (sorted.length === 0) return null;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return Math.round(sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo));
}

export function weightedMedian(items) {
  const valid = items.filter((i) => i.value != null);
  if (valid.length === 0) return null;
  const sorted = [...valid].sort((a, b) => a.value - b.value);
  const totalWeight = sorted.reduce((s, i) => s + i.weight, 0);
  let cumulative = 0;
  const half = totalWeight / 2;
  for (const item of sorted) {
    cumulative += item.weight;
    if (cumulative >= half) return item.value;
  }
  return sorted[sorted.length - 1].value;
}

export function parseWeekLabel(week) {
  const match = week.match(/^(\d{4})-W(\d{2})$/i);
  if (!match) return null;
  return { year: Number(match[1]), week: Number(match[2]) };
}

export function compareWeekLabels(a, b) {
  const pa = parseWeekLabel(a);
  const pb = parseWeekLabel(b);
  if (!pa || !pb) return String(a).localeCompare(String(b));
  if (pa.year !== pb.year) return pa.year - pb.year;
  return pa.week - pb.week;
}

export function weekFromFilename(name) {
  const match = name.match(/(\d{4}-W\d{2})\.json$/i);
  return match ? match[1] : null;
}

export function isoWeekFromDate(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function aggregateUrlRuns(runs) {
  const succeeded = runs.filter((r) => r.ok);
  const latencies = succeeded.map((r) => r.totalMs).sort((a, b) => a - b);
  return {
    attempted: runs.length,
    succeeded: succeeded.length,
    p50Ms: percentile(latencies, 0.5),
    p95Ms: percentile(latencies, 0.95),
    successRate: runs.length ? succeeded.length / runs.length : 0,
  };
}

export function aggregateProviderFromUrls(urlResults) {
  const totalAttempted = urlResults.reduce((s, u) => s + u.attempted, 0);
  const totalSucceeded = urlResults.reduce((s, u) => s + u.succeeded, 0);
  return {
    p50Ms: weightedMedian(urlResults.map((u) => ({ value: u.p50Ms, weight: u.weight }))),
    p95Ms: weightedMedian(urlResults.map((u) => ({ value: u.p95Ms, weight: u.weight }))),
    successRate: totalAttempted ? totalSucceeded / totalAttempted : 0,
    sampleRuns: totalAttempted,
    sampleUrls: urlResults.length,
  };
}
