"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FraudSummary = {
  blockedTotal: number;
  blockedLast24h: number;
  blockedLast7d: number;
  topReasons: { reason: string; count: number }[];
  creditsPrevented: number;
  blockRatePercent: number;
};

type FraudLog = {
  id: string;
  userId: string;
  email: string | null;
  githubUsername: string | null;
  signupIp: string | null;
  trustStatus: string;
  blockReason: string | null;
  signals: Record<string, unknown>;
  referredBy: string | null;
  referrerEmail: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

function reasonLabel(code: string | null): string {
  if (!code) return "-";
  return code.replace(/_/g, " ");
}

export function AdminFraudPanel() {
  const [summary, setSummary] = useState<FraudSummary | null>(null);
  const [logs, setLogs] = useState<FraudLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [since, setSince] = useState("7d");
  const [selected, setSelected] = useState<FraudLog | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const sinceIso = useCallback(() => {
    const days = since === "24h" ? 1 : since === "30d" ? 30 : 7;
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  }, [since]);

  const loadFraud = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: "blocked",
        since: sinceIso(),
      });
      if (query.trim()) params.set("q", query.trim());
      const res = await fetch(`/api/admin/fraud?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load fraud log");
        return;
      }
      setSummary(data.summary ?? null);
      setLogs(data.logs ?? []);
      setTotal(data.total ?? 0);
    } catch {
      setError("Failed to load fraud log");
    } finally {
      setLoading(false);
    }
  }, [query, sinceIso]);

  useEffect(() => {
    void loadFraud();
  }, [loadFraud]);

  async function unblock(userId: string) {
    setUpdatingId(userId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/fraud/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unblock" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unblock failed");
        return;
      }
      await loadFraud();
      setSelected(null);
    } catch {
      setError("Unblock failed");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div id="fraud-log" className="mt-12 space-y-6 scroll-mt-8">
      <section className="border border-border bg-card p-6">
        <h2 className="font-semibold">Fraud log</h2>
        <p className="mt-1 text-sm text-muted">
          Signups blocked from receiving free credits. Review signals and unblock
          false positives.
        </p>

        {summary ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted">Blocked (24h)</p>
              <p className="text-xl font-semibold">{summary.blockedLast24h}</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted">Blocked (7d)</p>
              <p className="text-xl font-semibold">{summary.blockedLast7d}</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted">Credits prevented</p>
              <p className="text-xl font-semibold">
                {summary.creditsPrevented.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted">Block rate</p>
              <p className="text-xl font-semibold">{summary.blockRatePercent}%</p>
            </div>
          </div>
        ) : null}

        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            void loadFraud();
          }}
        >
          <div className="flex-1">
            <Label htmlFor="fraud-search">Search</Label>
            <Input
              id="fraud-search"
              placeholder="email, GitHub username, IP, or UUID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="fraud-since">Period</Label>
            <select
              id="fraud-since"
              value={since}
              onChange={(e) => setSince(e.target.value)}
              className="mt-1.5 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Loading…" : "Refresh"}
          </Button>
        </form>
      </section>

      {error ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      <section className="border border-border bg-card p-6">
        <h3 className="font-semibold">
          Blocked signups ({total})
        </h3>
        {loading ? (
          <p className="mt-4 text-sm text-muted">Loading…</p>
        ) : logs.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No blocked signups in this period.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 pr-4 font-medium">Blocked at</th>
                  <th className="py-2 pr-4 font-medium">Account</th>
                  <th className="py-2 pr-4 font-medium">Reason</th>
                  <th className="py-2 pr-4 font-medium">Signals</th>
                  <th className="py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border/50">
                    <td className="py-3 pr-4 text-xs text-muted">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <p>{log.email ?? log.githubUsername ?? "-"}</p>
                      <p className="font-mono text-xs text-muted">{log.userId}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {reasonLabel(log.blockReason)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted">
                      {log.signupIp ? `IP ${log.signupIp}` : "-"}
                      {log.referrerEmail ? (
                        <span className="block">via {log.referrerEmail}</span>
                      ) : null}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelected(log)}
                        >
                          Details
                        </Button>
                        {log.trustStatus === "blocked" ? (
                          <Button
                            size="sm"
                            disabled={updatingId === log.userId}
                            onClick={() => void unblock(log.userId)}
                          >
                            {updatingId === log.userId ? "Saving…" : "Unblock"}
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected ? (
        <section className="border border-border bg-card p-6">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-semibold">Signal details</h3>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelected(null)}
            >
              Close
            </Button>
          </div>
          <p className="mt-2 text-sm text-muted">
            {selected.email ?? selected.githubUsername} ·{" "}
            {reasonLabel(selected.blockReason)}
          </p>
          <pre className="mt-4 max-h-96 overflow-auto rounded-lg border border-border bg-background p-4 font-mono text-xs">
            {JSON.stringify(selected.signals, null, 2)}
          </pre>
        </section>
      ) : null}
    </div>
  );
}
