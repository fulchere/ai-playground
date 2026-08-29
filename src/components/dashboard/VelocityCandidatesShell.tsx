"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

export function VelocityCandidatesShell({ pending = true }: { pending?: boolean }) {
  return (
    <div className="mt-8 border border-border bg-card p-6">
      <p className="text-sm text-muted">Expansion velocity candidates</p>
      <AnimatedNumber
        value={0}
        pending={pending}
        className="mt-2 block font-mono text-2xl font-bold tabular-nums"
      />
      <p className="mt-2 text-xs text-muted">
        Free-tier users with ≥100 calls/week and WoW surge (instant or sustained).
        Dry-run count; sends via daily email cron.
      </p>
    </div>
  );
}
