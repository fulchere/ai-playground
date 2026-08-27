"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

function pct(value: number | null, digits = 1): string {
  if (value === null) return "-";
  return `${(value * 100).toFixed(digits)}%`;
}

/** Basis-point scale (×10000) so AnimatedNumber spring works with 2 decimal % display. */
function toPctScale(value: number | null): number | null {
  if (value === null) return null;
  return Math.round(value * 1_000_000) / 100;
}

function fromPctScale(n: number): string {
  return `${(n / 100).toFixed(2)}%`;
}

export function PilotGateBadge({
  label,
  current,
  target,
  passed,
  pending = false,
}: {
  label: string;
  current: number | null;
  target: number;
  passed: boolean | null;
  pending?: boolean;
}) {
  const scaled = pending ? 0 : toPctScale(current);

  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold font-mono">
        <AnimatedNumber
          value={scaled}
          format={fromPctScale}
          pending={pending || current === null}
        />
      </p>
      <p className="text-xs text-muted">Target ≥ {pct(target, 1)}</p>
      <p className="mt-2 text-xs">
        {pending ? (
          <span className="text-muted">Loading…</span>
        ) : passed === null ? (
          <span className="text-muted">Awaiting data</span>
        ) : passed ? (
          <span className="text-green-500">Passing</span>
        ) : (
          <span className="text-yellow-400">Below target</span>
        )}
      </p>
    </div>
  );
}

export function pctDisplay(value: number | null, digits = 1): string {
  return pct(value, digits);
}
