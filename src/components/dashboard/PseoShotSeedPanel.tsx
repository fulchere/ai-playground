"use client";

import { AnimatedText } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import type { ShotSeedQueueStats } from "@/lib/pseo/shot-seed-queue";

function formatWhen(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString();
}

export function PseoShotSeedPanel({
  stats,
  pending = false,
}: {
  stats: ShotSeedQueueStats | null;
  pending?: boolean;
}) {
  const unavailable = !pending && stats === null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Shot seed queue</h2>
      <p className="mt-1 text-xs text-muted">
        Background Browserless captures → R2 CDN →{" "}
        <code className="font-mono">shot-assets.ts</code>
      </p>

      {unavailable && (
        <p className="mt-3 rounded-lg border border-border p-4 text-sm text-muted">
          Shot seed queue unavailable — apply migration{" "}
          <code className="font-mono">20260902000000_shot_seed_queue</code>
        </p>
      )}

      {stats && (
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <PseoMetricCard label="Pending" value={stats.pending} pending={pending} />
          <PseoMetricCard label="Processing" value={stats.processing} pending={pending} />
          <PseoMetricCard label="Completed" value={stats.completed} pending={pending} />
          <PseoMetricCard label="Failed" value={stats.failed} pending={pending} />
        </div>
      )}

      {stats && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3 text-sm text-muted">
          <p>
            Seeded assets:{" "}
            <span className="font-mono text-foreground">{stats.assets_total}</span>
          </p>
          <p>
            Stale (&gt;90d):{" "}
            <span className="font-mono text-foreground">{stats.stale_assets_90d}</span>
          </p>
          <p>
            Next scheduled:{" "}
            <AnimatedText
              value={stats.next_scheduled_for ? formatWhen(stats.next_scheduled_for) : "-"}
              pending={pending}
              className="font-mono text-foreground"
            />
          </p>
        </div>
      )}
    </section>
  );
}
