"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

export function PseoMetricCard({
  label,
  value,
  pending = false,
  valueClassName = "text-2xl font-bold",
  format,
  subtitle,
}: {
  label: string;
  value: number | null;
  pending?: boolean;
  valueClassName?: string;
  format?: (n: number) => string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-xs text-muted">{label}</p>
      <AnimatedNumber
        value={value}
        pending={pending}
        format={format}
        className={valueClassName}
      />
      {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
    </div>
  );
}
