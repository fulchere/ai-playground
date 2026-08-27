import { APP_URL } from "@/lib/seo/constants";

export type CruxMetricSummary = {
  key: string;
  label: string;
  p75: number;
  display: string;
  rating: "good" | "needs-improvement" | "poor";
  goodShare: number | null;
};

export type CruxOriginSummary = {
  status: "ok" | "no-key" | "no-data" | "error";
  origin: string;
  collectionPeriod: string | null;
  metrics: CruxMetricSummary[];
  error?: string;
};

const CRUX_API = "https://chromeuxreport.googleapis.com/v1/records:queryRecord";

const METRIC_DEFS = [
  { key: "largest_contentful_paint", label: "LCP", good: 2500, poor: 4000, unit: "ms" as const },
  { key: "interaction_to_next_paint", label: "INP", good: 200, poor: 500, unit: "ms" as const },
  { key: "cumulative_layout_shift", label: "CLS", good: 0.1, poor: 0.25, unit: "score" as const },
  { key: "experimental_time_to_first_byte", label: "TTFB", good: 800, poor: 1800, unit: "ms" as const },
];

function rate(p75: number, good: number, poor: number): CruxMetricSummary["rating"] {
  if (p75 <= good) return "good";
  if (p75 <= poor) return "needs-improvement";
  return "poor";
}

function fmtDate(d?: { year?: number; month?: number; day?: number }): string | null {
  if (!d?.year || !d?.month || !d?.day) return null;
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

export async function fetchCruxOriginSummary(
  origin = APP_URL,
): Promise<CruxOriginSummary> {
  const key = process.env.CRUX_API_KEY?.trim();
  if (!key) {
    return { status: "no-key", origin, collectionPeriod: null, metrics: [] };
  }

  try {
    const res = await fetch(`${CRUX_API}?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ origin }),
      next: { revalidate: 86400 },
    });

    if (res.status === 404) {
      return { status: "no-data", origin, collectionPeriod: null, metrics: [] };
    }

    const data = (await res.json()) as {
      record?: {
        collectionPeriod?: {
          firstDate?: { year?: number; month?: number; day?: number };
          lastDate?: { year?: number; month?: number; day?: number };
        };
        metrics?: Record<
          string,
          {
            percentiles?: { p75?: number | string };
            histogram?: Array<{ density?: number }>;
          }
        >;
      };
      error?: { message?: string };
    };

    if (!res.ok) {
      return {
        status: "error",
        origin,
        collectionPeriod: null,
        metrics: [],
        error: data.error?.message ?? `CrUX API ${res.status}`,
      };
    }

    const record = data.record;
    const metrics: CruxMetricSummary[] = [];

    for (const def of METRIC_DEFS) {
      const m = record?.metrics?.[def.key];
      const p75raw = m?.percentiles?.p75;
      if (p75raw == null) continue;
      const p75 = Number(p75raw);
      metrics.push({
        key: def.key,
        label: def.label,
        p75,
        display:
          def.unit === "ms"
            ? `${Math.round(p75).toLocaleString("en-US")} ms`
            : p75.toFixed(2),
        rating: rate(p75, def.good, def.poor),
        goodShare: m?.histogram?.[0]?.density ?? null,
      });
    }

    const first = fmtDate(record?.collectionPeriod?.firstDate);
    const last = fmtDate(record?.collectionPeriod?.lastDate);

    return {
      status: metrics.length ? "ok" : "no-data",
      origin,
      collectionPeriod: first && last ? `${first} → ${last}` : null,
      metrics,
    };
  } catch (err) {
    return {
      status: "error",
      origin,
      collectionPeriod: null,
      metrics: [],
      error: err instanceof Error ? err.message : "CrUX fetch failed",
    };
  }
}
