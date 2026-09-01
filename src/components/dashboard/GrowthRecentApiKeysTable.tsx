"use client";

export type RecentApiKeyRow = {
  id: string;
  createdAt: string;
  keyPrefix: string;
  keyType: string;
  name: string;
  userId: string;
  userEmail: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
};

type GrowthRecentApiKeysTableProps = {
  rows: RecentApiKeyRow[];
  total: number;
  limit: number;
  offset: number;
  onPageChange: (offset: number) => void;
  pending?: boolean;
  loaded?: boolean;
};

function truncate(value: string | null, max = 32): string {
  if (!value) return "-";
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function GrowthRecentApiKeysTable({
  rows,
  total,
  limit,
  offset,
  onPageChange,
  pending = false,
  loaded = true,
}: GrowthRecentApiKeysTableProps) {
  const start = total === 0 ? 0 : offset + 1;
  const end = Math.min(offset + rows.length, total);
  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  return (
    <section className="border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Recent key creations</h3>
          <p className="mt-1 text-sm text-muted">
            API keys created in the selected window, newest first.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>
            {total === 0
              ? "No keys"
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
              <tr className="ui-label border-b border-border text-left">
                <th className="px-2 py-2">Created</th>
                <th className="px-2 py-2">Prefix</th>
                <th className="px-2 py-2">Type</th>
                <th className="hidden px-2 py-2 md:table-cell">Name</th>
                <th className="px-2 py-2">User</th>
                <th className="hidden px-2 py-2 lg:table-cell">Last used</th>
                <th className="px-2 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border/50 align-top">
                  <td className="px-2 py-2 font-mono text-xs tabular-nums whitespace-nowrap">
                    {new Date(row.createdAt).toLocaleString()}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs">{row.keyPrefix}</td>
                  <td className="px-2 py-2 text-xs capitalize">{row.keyType}</td>
                  <td className="hidden px-2 py-2 text-xs md:table-cell">
                    {row.name}
                  </td>
                  <td
                    className="max-w-[160px] px-2 py-2 text-xs"
                    title={row.userEmail ?? row.userId}
                  >
                    {truncate(row.userEmail ?? row.userId, 24)}
                  </td>
                  <td className="hidden px-2 py-2 font-mono text-xs tabular-nums lg:table-cell">
                    {row.lastUsedAt
                      ? new Date(row.lastUsedAt).toLocaleString()
                      : "Never"}
                  </td>
                  <td className="px-2 py-2 text-xs">
                    {row.revokedAt ? "Revoked" : "Active"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loaded && rows.length === 0 && (
          <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
            No API keys in this window.
          </p>
        )}
      </div>
    </section>
  );
}
