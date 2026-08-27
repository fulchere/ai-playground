"use client";

export type RecentVisitRow = {
  id: string;
  createdAt: string;
  visitorId: string;
  userId: string | null;
  userEmail: string | null;
  path: string;
  referrer: string | null;
  referralCode: string | null;
  clientIp: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  deviceType: string | null;
  userAgent: string | null;
  converted: boolean;
};

type GrowthRecentVisitsTableProps = {
  rows: RecentVisitRow[];
  total: number;
  limit: number;
  offset: number;
  onPageChange: (offset: number) => void;
  pending?: boolean;
  loaded?: boolean;
};

function truncate(value: string | null, max = 32): string {
  if (!value) return "—";
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function shortId(value: string | null): string {
  if (!value) return "—";
  return value.slice(0, 8);
}

function formatLocation(
  city: string | null,
  region: string | null,
  country: string | null,
): string {
  const parts = [city, region, country].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

export function GrowthRecentVisitsTable({
  rows,
  total,
  limit,
  offset,
  onPageChange,
  pending = false,
  loaded = true,
}: GrowthRecentVisitsTableProps) {
  const start = total === 0 ? 0 : offset + 1;
  const end = Math.min(offset + rows.length, total);
  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  return (
    <section className="border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Visit log</h3>
          <p className="mt-1 text-sm text-muted">
            Individual page views with request context. Dashboard and API traffic
            are excluded.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>
            {total === 0
              ? "No visits"
              : `Showing ${start.toLocaleString()}–${end.toLocaleString()} of ${total.toLocaleString()}`}
          </span>
          <button
            type="button"
            disabled={!canPrev || pending}
            onClick={() => onPageChange(Math.max(0, offset - limit))}
            className="rounded-md border border-border px-2 py-1 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!canNext || pending}
            onClick={() => onPageChange(offset + limit)}
            className="rounded-md border border-border px-2 py-1 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div className="relative mt-3 min-h-[120px]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted">
                <th className="px-2 py-2">Time</th>
                <th className="px-2 py-2">Path</th>
                <th className="px-2 py-2">Referrer</th>
                <th className="px-2 py-2">Visitor</th>
                <th className="px-2 py-2">User</th>
                <th className="px-2 py-2">Ref code</th>
                <th className="px-2 py-2">IP</th>
                <th className="px-2 py-2">Location</th>
                <th className="px-2 py-2">Device</th>
                <th className="px-2 py-2">UA</th>
                <th className="px-2 py-2">Converted</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border/50 align-top">
                  <td className="px-2 py-2 font-mono text-xs tabular-nums whitespace-nowrap">
                    {new Date(row.createdAt).toLocaleString()}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs">{row.path}</td>
                  <td
                    className="max-w-[180px] px-2 py-2 font-mono text-xs text-muted"
                    title={row.referrer ?? undefined}
                  >
                    {truncate(row.referrer, 40)}
                  </td>
                  <td
                    className="px-2 py-2 font-mono text-xs text-muted"
                    title={row.visitorId}
                  >
                    {shortId(row.visitorId)}
                  </td>
                  <td
                    className="max-w-[160px] px-2 py-2 text-xs"
                    title={row.userEmail ?? row.userId ?? undefined}
                  >
                    {truncate(row.userEmail ?? row.userId, 24)}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs">
                    {row.referralCode ?? "—"}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs">
                    {row.clientIp ?? "—"}
                  </td>
                  <td className="px-2 py-2 text-xs">
                    {formatLocation(row.city, row.region, row.country)}
                  </td>
                  <td className="px-2 py-2 text-xs capitalize">
                    {row.deviceType ?? "—"}
                  </td>
                  <td
                    className="max-w-[200px] px-2 py-2 font-mono text-xs text-muted"
                    title={row.userAgent ?? undefined}
                  >
                    {truncate(row.userAgent, 48)}
                  </td>
                  <td className="px-2 py-2 text-xs">
                    {row.converted ? "Yes" : "No"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loaded && rows.length === 0 && (
          <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
            No visits in this window.
          </p>
        )}
      </div>
    </section>
  );
}
