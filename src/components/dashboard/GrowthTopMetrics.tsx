import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { getPublicStats } from "@/lib/stats/public-stats";

export function GrowthTopMetricsShell({ pending = false }: { pending?: boolean }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      <MetricCard label="Total API calls" value={null} pending={pending} />
      <MetricCard label="Active devs (30d)" value={null} pending={pending} />
      <MetricCard label="Badge impressions" value={null} pending={pending} />
      <MetricCard
        label="Updated"
        textValue={null}
        pending={pending}
        isText
      />
    </div>
  );
}

export async function GrowthTopMetrics() {
  const stats = await getPublicStats();

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      <MetricCard label="Total API calls" value={stats.totalCalls} />
      <MetricCard label="Active devs (30d)" value={stats.activeDevs30d} />
      <MetricCard label="Badge impressions" value={stats.badgeImpressions} />
      <MetricCard
        label="Updated"
        textValue={new Date(stats.updatedAt).toLocaleString()}
        isText
      />
    </div>
  );
}

function MetricCard({
  label,
  value = null,
  textValue = null,
  pending = false,
  isText = false,
}: {
  label: string;
  value?: number | null;
  textValue?: string | null;
  pending?: boolean;
  isText?: boolean;
}) {
  return (
    <div className="border border-border bg-card p-6">
      <p className="text-sm text-muted">{label}</p>
      {isText ? (
        <AnimatedText
          value={textValue}
          pending={pending}
          className="mt-2 block font-mono text-2xl font-bold tabular-nums"
        />
      ) : (
        <AnimatedNumber
          value={value}
          pending={pending}
          className="mt-2 block font-mono text-2xl font-bold tabular-nums"
        />
      )}
    </div>
  );
}
