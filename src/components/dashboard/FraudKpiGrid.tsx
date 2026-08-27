"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import type { FraudSummaryDisplay } from "@/lib/dashboard/fraud-placeholders";

function FraudMetricCard({
  label,
  value,
  format,
  pending = false,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  pending?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <p className="text-xs text-muted">{label}</p>
      <AnimatedNumber
        value={value}
        format={format}
        pending={pending}
        className="text-xl font-semibold"
      />
    </div>
  );
}

export function FraudKpiGrid({
  summary,
  pending = false,
}: {
  summary: FraudSummaryDisplay;
  pending?: boolean;
}) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <FraudMetricCard
        label="Blocked (24h)"
        value={summary.blockedLast24h}
        pending={pending}
      />
      <FraudMetricCard
        label="Blocked (7d)"
        value={summary.blockedLast7d}
        pending={pending}
      />
      <FraudMetricCard
        label="Credits prevented"
        value={summary.creditsPrevented}
        format={(n) => n.toLocaleString()}
        pending={pending}
      />
      <FraudMetricCard
        label="Block rate"
        value={summary.blockRatePercent}
        format={(n) => `${n}%`}
        pending={pending}
      />
    </div>
  );
}
