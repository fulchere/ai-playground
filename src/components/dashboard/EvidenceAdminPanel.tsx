"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type EvidenceAdminPayload = {
  days: number;
  totals: {
    packs: number;
    completed: number;
    failed: number;
    pending: number;
    allowance: number;
    credits: number;
    x402: number;
    tsaFailures: number;
    browserlessFailures: number;
    failureRate: number;
  };
  latencyMs: {
    p50: number | null;
    p95: number | null;
    sampleSize: number;
  };
  subscriptions: {
    byPlan: Record<string, number>;
    mrrEstimateUsd: number;
    activeCount: number;
  };
  topUsers: Array<{
    userId: string;
    email: string | null;
    plan: string | null;
    packsUsedPeriod: number | null;
    packsPerMonth: number | null;
    packs: number;
    completed: number;
    failed: number;
  }>;
  recent: Array<{
    id: string;
    status: string;
    creditsCharged: number;
    url: string;
    createdAt: string;
    error: string | null;
  }>;
};

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="border border-border bg-background px-4 py-3">
      <p className="ui-label">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export function EvidenceAdminPanel() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<EvidenceAdminPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/dashboard/admin/evidence?days=${days}`)
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error ?? `HTTP ${r.status}`);
        setData(json as EvidenceAdminPayload);
        setError(null);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Failed to load");
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [days]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Evidence ops</h1>
          <p className="mt-1 text-sm text-muted">
            Pack volume, billing mix, subscriptions, and failure signals.
          </p>
        </div>
        <label className="text-sm text-muted">
          Window{" "}
          <select
            className="ml-2 rounded-md border border-border bg-background px-2 py-1.5 text-foreground"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={7}>7d</option>
            <option value={30}>30d</option>
            <option value={90}>90d</option>
          </select>
        </label>
      </div>

      {error ? (
        <p className="rounded-md border border-error/30 bg-error/10 px-4 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}

      {loading || !data ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Packs" value={data.totals.packs} />
            <Metric label="Completed" value={data.totals.completed} />
            <Metric label="Failed" value={data.totals.failed} />
            <Metric
              label="Failure rate"
              value={`${data.totals.failureRate}%`}
            />
            <Metric label="Allowance" value={data.totals.allowance} />
            <Metric label="Credits" value={data.totals.credits} />
            <Metric label="x402 (approx)" value={data.totals.x402} />
            <Metric
              label="Active subs / MRR"
              value={`${data.subscriptions.activeCount} / $${data.subscriptions.mrrEstimateUsd}`}
            />
            <Metric
              label="P50 latency"
              value={
                data.latencyMs.p50 != null
                  ? `${Math.round(data.latencyMs.p50 / 1000)}s`
                  : "—"
              }
            />
            <Metric
              label="P95 latency"
              value={
                data.latencyMs.p95 != null
                  ? `${Math.round(data.latencyMs.p95 / 1000)}s`
                  : "—"
              }
            />
            <Metric label="TSA fails" value={data.totals.tsaFailures} />
            <Metric
              label="Browserless fails"
              value={data.totals.browserlessFailures}
            />
          </div>

          <section className="border border-border bg-card p-6">
            <h2 className="font-semibold">Subscriptions by plan</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              {Object.entries(data.subscriptions.byPlan).map(([plan, n]) => (
                <li key={plan} className="border border-border px-3 py-2">
                  <span className="capitalize">{plan}</span>: {n}
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-border bg-card p-6">
            <h2 className="font-semibold">Top users</h2>
            {data.topUsers.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No pack volume in window.</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted">
                      <th className="py-2 pr-3 font-medium">User</th>
                      <th className="py-2 pr-3 font-medium">Plan</th>
                      <th className="py-2 pr-3 font-medium">Packs</th>
                      <th className="py-2 pr-3 font-medium">OK / fail</th>
                      <th className="py-2 font-medium">Allowance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topUsers.map((u) => (
                      <tr key={u.userId} className="border-b border-border/60">
                        <td className="py-2 pr-3">
                          {u.email ?? (
                            <span className="font-mono text-xs">{u.userId.slice(0, 8)}…</span>
                          )}
                        </td>
                        <td className="py-2 pr-3 capitalize">{u.plan ?? "—"}</td>
                        <td className="py-2 pr-3 tabular-nums">{u.packs}</td>
                        <td className="py-2 pr-3 tabular-nums">
                          {u.completed} / {u.failed}
                        </td>
                        <td className="py-2 tabular-nums">
                          {u.packsUsedPeriod != null && u.packsPerMonth != null
                            ? `${u.packsUsedPeriod}/${u.packsPerMonth}`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-muted">
              User detail with packs:{" "}
              <Link href="/dashboard/admin" className="text-accent hover:underline">
                Users
              </Link>
            </p>
          </section>

          <section className="border border-border bg-card p-6">
            <h2 className="font-semibold">Recent packs</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {data.recent.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col gap-1 border-b border-border/50 py-2 sm:flex-row sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted">{p.id}</p>
                    <p className="truncate">{p.url}</p>
                  </div>
                  <p className="shrink-0 text-muted">
                    {p.status} · {p.creditsCharged === 0 ? "included" : `${p.creditsCharged} cr`}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
