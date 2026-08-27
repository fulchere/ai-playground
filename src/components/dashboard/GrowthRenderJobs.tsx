"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

type JobStats = {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
};

export function GrowthRenderJobs({
  renderJobs,
  pending = false,
}: {
  renderJobs: Record<string, JobStats>;
  pending?: boolean;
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

  return (
    <section>
      <h2 className="font-semibold tracking-tight">Async render jobs</h2>
      <p className="mt-1 text-sm text-muted">
        Screenshot and PDF job health from durable render_jobs table.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <JobCard title="Screenshot" stats={screenshot} />
        <JobCard title="PDF" stats={pdf} />
      </div>
    </section>
  );
}
