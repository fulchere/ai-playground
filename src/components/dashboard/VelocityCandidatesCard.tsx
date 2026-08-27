import { getVelocityCandidates } from "@/lib/email/velocity";

export async function VelocityCandidatesCard() {
  const candidates = await getVelocityCandidates(1000);

  return (
    <div className="mt-8 border border-border bg-card p-6">
      <p className="text-sm text-muted">Expansion velocity candidates</p>
      <p className="mt-2 font-mono text-2xl font-bold tabular-nums">
        {candidates.length}
      </p>
      <p className="mt-2 text-xs text-muted">
        Free-tier users with ≥100 calls/week and WoW surge (instant or sustained).
        Dry-run count; sends via daily email cron.
      </p>
    </div>
  );
}
