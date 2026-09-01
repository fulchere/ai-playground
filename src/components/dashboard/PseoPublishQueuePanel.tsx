"use client";

import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import type { PublishCadenceDecision } from "@/lib/pseo/pilot-gate";
import { NORMAL_BATCH_LIMIT } from "@/lib/pseo/pilot-gate";
import type { PublishQueueStats } from "@/lib/pseo/publish-queue";

function formatWhen(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString();
}

export function PseoPublishQueuePanel({
  stats,
  cadence,
  pruneCandidateCount,
  pending = false,
}: {
  stats: PublishQueueStats | null;
  cadence: PublishCadenceDecision | null;
  pruneCandidateCount: number | null;
  pending?: boolean;
}) {
  const unavailable = !pending && stats === null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Publish queue</h2>

      {unavailable && (
        <p className="mt-3 rounded-lg border border-border p-4 text-sm text-muted">
          Publish queue unavailable - run{" "}
          <code className="font-mono">npm run pseo:seed -- --staged</code> after
          migration.
        </p>
      )}

      {cadence?.paused && (
        <div className="mt-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4 text-sm">
          <p className="font-medium text-yellow-400">Publish paused</p>
          <p className="mt-1 text-muted">{cadence.reason}</p>
        </div>
      )}

      {cadence && !cadence.paused && cadence.batchLimit < NORMAL_BATCH_LIMIT && (
        <p className="mt-3 text-sm text-yellow-400">{cadence.reason}</p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        <PseoMetricCard
          label="Pending"
          value={stats?.pending ?? 0}
          pending={pending}
        />
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Next scheduled</p>
          <AnimatedText
            value={stats?.next_scheduled_for ? formatWhen(stats.next_scheduled_for) : stats ? "-" : null}
            pending={pending}
            className="text-sm font-mono"
          />
        </div>
        <PseoMetricCard
          label="Published this week"
          value={stats?.published_this_week ?? 0}
          pending={pending}
          valueClassName="text-2xl font-bold text-green-500"
        />
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Prune candidates (dry-run)</p>
          {pruneCandidateCount != null ? (
            <AnimatedNumber
              value={pruneCandidateCount}
              pending={pending}
              className="text-2xl font-bold"
            />
          ) : (
            <AnimatedText
              value={pending ? null : "-"}
              pending={pending}
              className="text-2xl font-bold"
            />
          )}
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="py-2 text-left">Batch</th>
            <th className="py-2 text-left">Template</th>
            <th className="py-2 text-left">Pending</th>
            <th className="py-2 text-left">Published</th>
            <th className="py-2 text-left">Next</th>
          </tr>
        </thead>
        <tbody>
          {(stats?.batches ?? []).map((batch) => (
            <tr key={batch.batch_id} className="border-b border-border/50">
              <td className="py-2 font-mono text-xs">{batch.batch_id}</td>
              <td className="py-2">{batch.template}</td>
              <td className="py-2">
                <AnimatedNumber value={batch.pending} pending={pending} />
              </td>
              <td className="py-2">
                <AnimatedNumber value={batch.published} pending={pending} />
              </td>
              <td className="py-2 font-mono text-xs">
                {formatWhen(batch.next_scheduled_for)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
