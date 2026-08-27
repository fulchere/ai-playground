import type { PublishQueueStats } from "@/lib/pseo/publish-queue";
import type { PublishCadenceDecision } from "@/lib/pseo/pilot-gate";

function formatWhen(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export function PseoPublishQueuePanel({
  stats,
  cadence,
  pruneCandidateCount,
}: {
  stats: PublishQueueStats | null;
  cadence: PublishCadenceDecision | null;
  pruneCandidateCount: number | null;
}) {
  if (!stats) {
    return (
      <div className="mt-6 rounded-lg border border-border p-4 text-sm text-muted">
        Publish queue unavailable — run <code className="font-mono">npm run pseo:seed -- --staged</code> after migration.
      </div>
    );
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Publish queue</h2>

      {cadence?.paused && (
        <div className="mt-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4 text-sm">
          <p className="font-medium text-yellow-400">Publish paused</p>
          <p className="mt-1 text-muted">{cadence.reason}</p>
        </div>
      )}

      {cadence && !cadence.paused && cadence.batchLimit < 50 && (
        <p className="mt-3 text-sm text-yellow-400">{cadence.reason}</p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Pending</p>
          <p className="text-2xl font-bold">{stats.pending}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Next scheduled</p>
          <p className="text-sm font-mono">{formatWhen(stats.next_scheduled_for)}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Published this week</p>
          <p className="text-2xl font-bold text-green-500">{stats.published_this_week}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="text-xs text-muted">Prune candidates (dry-run)</p>
          <p className="text-2xl font-bold">{pruneCandidateCount ?? "—"}</p>
        </div>
      </div>

      {stats.batches.length > 0 && (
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
            {stats.batches.map((batch) => (
              <tr key={batch.batch_id} className="border-b border-border/50">
                <td className="py-2 font-mono text-xs">{batch.batch_id}</td>
                <td className="py-2">{batch.template}</td>
                <td className="py-2">{batch.pending}</td>
                <td className="py-2">{batch.published}</td>
                <td className="py-2 font-mono text-xs">{formatWhen(batch.next_scheduled_for)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
