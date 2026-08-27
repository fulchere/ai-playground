"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

export function PseoMetricCard({
  label,
  value,
  pending = false,
  valueClassName = "text-2xl font-bold",
}: {
  label: string;
  value: number | null;
  pending?: boolean;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-xs text-muted">{label}</p>
      <AnimatedNumber
        value={value}
        pending={pending}
        className={valueClassName}
      />
    </div>
  );
}
