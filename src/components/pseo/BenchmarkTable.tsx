import Link from "next/link";
import { FreshnessBadge } from "@/components/seo/FreshnessBadge";
import type { BenchmarkSnapshot } from "@/lib/pseo/types";

export type BenchmarkTableProps = {
  competitorName: string;
  forgekitSnapshot: BenchmarkSnapshot;
  competitorSnapshot?: BenchmarkSnapshot;
  forgekitMs: number | null;
  competitorMs: number | null;
  showStatistics?: boolean;
};

function isMeasured(snap?: BenchmarkSnapshot, ms?: number | null) {
  return snap?.status === "measured" && typeof ms === "number";
}

function LatencyCell({
  ms,
  snap,
  highlight,
}: {
  ms: number | null;
  snap?: BenchmarkSnapshot;
  highlight?: boolean;
}) {
  if (!isMeasured(snap, ms)) {
    return <span className="italic text-muted">Pending measurement</span>;
  }
  return (
    <span className={highlight ? "font-mono text-accent" : "font-mono"}>
      {ms}ms
    </span>
  );
}

export function BenchmarkTable({
  competitorName,
  forgekitSnapshot,
  competitorSnapshot,
  forgekitMs,
  competitorMs,
  showStatistics = true,
}: BenchmarkTableProps) {
  const forgekitMeasured = isMeasured(forgekitSnapshot, forgekitMs);
  const competitorMeasured = isMeasured(competitorSnapshot, competitorMs);
  const bothMeasured = forgekitMeasured && competitorMeasured;
  const forgekitWins =
    bothMeasured && forgekitMs != null && competitorMs != null && forgekitMs < competitorMs;

  const statistics =
    showStatistics &&
    bothMeasured &&
    forgekitMs != null &&
    competitorMs != null &&
    forgekitSnapshot.measuredAt
      ? (() => {
          const faster = forgekitMs < competitorMs;
          const winnerMs = faster ? forgekitMs : competitorMs;
          const loserMs = faster ? competitorMs : forgekitMs;
          const pct = loserMs > 0 ? Math.round(((loserMs - winnerMs) / loserMs) * 100) : 0;
          const successPct =
            forgekitSnapshot.successRate != null
              ? Math.round(forgekitSnapshot.successRate * 100)
              : null;
          if (faster) {
            return `Across our frozen corpus, ForgeKit P50 latency was ${forgekitMs}ms (${pct}% faster than ${competitorName} at ${competitorMs}ms)${successPct != null ? ` with ${successPct}% success rate` : ""} (measured ${forgekitSnapshot.measuredAt}).`;
          }
          return `Across our frozen corpus, ${competitorName} P50 latency was ${competitorMs}ms (${pct}% faster than ForgeKit at ${forgekitMs}ms)${successPct != null ? `; ForgeKit success rate ${successPct}%` : ""} (measured ${forgekitSnapshot.measuredAt}).`;
        })()
      : null;

  return (
    <section className="mt-0">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold">Live benchmark (CI corpus)</h2>
        {forgekitSnapshot.measuredAt ? (
          <FreshnessBadge date={forgekitSnapshot.measuredAt} label="Last verified" />
        ) : (
          <span className="font-mono text-xs text-muted">Benchmark pending</span>
        )}
      </div>

      <p className="mt-2 text-sm text-muted">
        Measured via our{" "}
        <Link href="/benchmarks/methodology" className="text-accent hover:underline">
          open-source harness
        </Link>{" "}
        on a frozen URL corpus.
      </p>

      {statistics ? <p className="mt-3 text-sm">{statistics}</p> : null}

      <div className="mt-4 overflow-x-auto">
        <table
          className="w-full min-w-[32rem] border-collapse text-sm"
          aria-label={`${competitorName} vs ForgeKit benchmark results`}
        >
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Metric</th>
              <th className="py-2 text-left">ForgeKit</th>
              <th className="py-2 text-left">{competitorName}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50">
              <td className="py-2">P50 response time</td>
              <td className="py-2">
                <LatencyCell
                  ms={forgekitMs}
                  snap={forgekitSnapshot}
                  highlight={forgekitWins}
                />
              </td>
              <td className="py-2">
                <LatencyCell ms={competitorMs} snap={competitorSnapshot} />
              </td>
            </tr>
            {forgekitSnapshot.p95Ms != null && (
              <tr className="border-b border-border/50">
                <td className="py-2">P95 response time</td>
                <td className="py-2">
                  <LatencyCell
                    ms={forgekitSnapshot.p95Ms}
                    snap={forgekitSnapshot}
                  />
                </td>
                <td className="py-2">
                  <LatencyCell
                    ms={
                      competitorSnapshot?.status === "measured"
                        ? competitorSnapshot.p95Ms ?? null
                        : null
                    }
                    snap={competitorSnapshot}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {forgekitMeasured && (
        <p className="mt-2 font-mono text-xs text-muted">
          P50, N={forgekitSnapshot.sampleRuns ?? "—"} runs across{" "}
          {forgekitSnapshot.sampleUrls ?? "—"} URLs · corpus{" "}
          {forgekitSnapshot.corpusVersion ?? "v1"}
        </p>
      )}
    </section>
  );
}
