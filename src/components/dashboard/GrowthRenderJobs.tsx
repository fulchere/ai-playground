"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

type JobStats = {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
};

type RenderJobFailure = {
  id: string;
  type: "screenshot" | "pdf";
  createdAt: string;
  target: string;
  error: string;
};

type RenderJobErrorBreakdown = {
  error: string;
  count: number;
  screenshot: number;
  pdf: number;
};

type RenderJobFailures = {
  recent: RenderJobFailure[];
  byError: RenderJobErrorBreakdown[];
};

function formatJobTypes(screenshot: number, pdf: number): string {
  const parts: string[] = [];
  if (screenshot > 0) parts.push(`screenshot (${screenshot})`);
  if (pdf > 0) parts.push(`pdf (${pdf})`);
  return parts.join(", ");
}

function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

export function GrowthRenderJobs({
  renderJobs,
  failures,
  pending = false,
  loaded = true,
}: {
  renderJobs: Record<string, JobStats>;
  failures: RenderJobFailures;
  pending?: boolean;
  loaded?: boolean;
}) {
  const screenshot = renderJobs.screenshot ?? {
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
  };
  const pdf = renderJobs.pdf ?? {
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
  };

  function JobCard({
    title,
    stats,
  }: {
    title: string;
    stats: JobStats;
  }) {
    const total =
      stats.pending + stats.processing + stats.completed + stats.failed;
    const successRate =
      total > 0
        ? Math.round((stats.completed / total) * 1000) / 10
        : null;

    return (
      <div className="border border-border bg-card p-4">
        <h3 className="font-semibold">{title}</h3>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted">Completed</dt>
            <dd className="font-mono text-lg tabular-nums text-green-500">
              <AnimatedNumber value={stats.completed} pending={pending} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Failed</dt>
            <dd className="font-mono text-lg tabular-nums text-red-400">
              <AnimatedNumber value={stats.failed} pending={pending} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Pending</dt>
            <dd className="font-mono tabular-nums">
              <AnimatedNumber value={stats.pending} pending={pending} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Processing</dt>
            <dd className="font-mono tabular-nums">
              <AnimatedNumber value={stats.processing} pending={pending} />
            </dd>
          </div>
        </dl>
        {successRate != null && (
          <p className="mt-2 text-xs text-muted">
            <AnimatedNumber
              value={successRate}
              format={(n) => `${n}% completion rate in window`}
              pending={pending}
            />
          </p>
        )}
      </div>
    );
  }

  const { recent, byError } = failures;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-semibold tracking-tight">Async render jobs</h2>
        <p className="mt-1 text-sm text-muted">
          Screenshot and PDF job health from durable render_jobs table.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <JobCard title="Screenshot" stats={screenshot} />
        <JobCard title="PDF" stats={pdf} />
      </div>

      {byError.length > 0 && (
        <div className="border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Error breakdown</h3>
          <div className="relative mt-3 min-h-[80px]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted">
                    <th className="px-2 py-2">Error</th>
                    <th className="px-2 py-2 text-right">Count</th>
                    <th className="px-2 py-2">Types</th>
                  </tr>
                </thead>
                <tbody>
                  {byError.map((row) => (
                    <tr
                      key={row.error}
                      className="border-b border-border/50"
                    >
                      <td
                        className="max-w-md px-2 py-2 text-xs"
                        title={row.error}
                      >
                        {truncate(row.error, 120)}
                      </td>
                      <td className="px-2 py-2 text-right font-mono tabular-nums text-red-400">
                        {row.count}
                      </td>
                      <td className="px-2 py-2 font-mono text-xs text-muted">
                        {formatJobTypes(row.screenshot, row.pdf)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="border border-border bg-card p-4">
        <h3 className="text-sm font-semibold">Recent failures</h3>
        <div className="relative mt-3 min-h-[120px]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[10px] uppercase tracking-wider text-muted">
                  <th className="px-2 py-2">Time</th>
                  <th className="px-2 py-2">Type</th>
                  <th className="px-2 py-2">Target</th>
                  <th className="px-2 py-2">Error</th>
                  <th className="px-2 py-2">Job ID</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={row.id} className="border-b border-border/50">
                    <td className="px-2 py-2 font-mono text-xs tabular-nums whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    <td className="px-2 py-2 capitalize">{row.type}</td>
                    <td
                      className="max-w-[200px] truncate px-2 py-2 font-mono text-xs text-muted"
                      title={row.target}
                    >
                      {row.target}
                    </td>
                    <td
                      className="max-w-xs px-2 py-2 text-xs"
                      title={row.error}
                    >
                      {truncate(row.error, 100)}
                    </td>
                    <td className="px-2 py-2 font-mono text-xs text-muted">
                      {row.id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {loaded && recent.length === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-10 text-sm text-muted">
              No failed jobs in this window.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
