"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import { pctDisplay } from "@/components/dashboard/PilotGateBadge";
import type { PlaceholderSegment } from "@/lib/dashboard/pseo-placeholders";

type GscSegment = {
  indexRate: number | null;
  pagesInSearch: number;
  published: number;
  avgPosition: number | null;
  ctr: number | null;
};

export function PseoPageStatsGrid({
  totalPages,
  published,
  noindex,
  linkCount,
  pending = false,
}: {
  totalPages: number;
  published: number;
  noindex: number;
  linkCount: number;
  pending?: boolean;
}) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-4">
      <PseoMetricCard label="Total pages" value={totalPages} pending={pending} />
      <PseoMetricCard
        label="Published"
        value={published}
        pending={pending}
        valueClassName="text-2xl font-bold text-green-500"
      />
      <PseoMetricCard label="Noindex" value={noindex} pending={pending} />
      <PseoMetricCard label="Page links" value={linkCount} pending={pending} />
    </div>
  );
}

function indexCell(
  rate: number | null,
  pagesInSearch: number,
  published: number,
) {
  if (rate === null) return <span className="text-muted">-</span>;
  const ok = rate >= 0.7;
  return (
    <span className={ok ? "text-green-500" : "text-yellow-400"}>
      {pctDisplay(rate)} ({pagesInSearch}/{published})
    </span>
  );
}

export function PseoSegmentTable({
  segments,
  pending = false,
  gscByTemplate,
}: {
  segments: PlaceholderSegment[];
  pending?: boolean;
  gscByTemplate?: Map<string, GscSegment> | null;
}) {
  return (
    <table className="mt-8 w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-border">
          <th className="py-2 text-left">Segment</th>
          <th className="py-2 text-left">Published</th>
          <th className="py-2 text-left">Noindex</th>
          <th className="py-2 text-left">Index rate</th>
          <th className="py-2 text-left">Avg pos</th>
          <th className="py-2 text-left">GSC CTR</th>
          <th className="py-2 text-left">Target</th>
        </tr>
      </thead>
      <tbody>
        {segments.map((s) => {
          const g = gscByTemplate?.get(s.name);
          return (
            <tr key={s.name} className="border-b border-border/50">
              <td className="py-2">{s.name}</td>
              <td className="py-2">
                <AnimatedNumber value={s.published} pending={pending} />
              </td>
              <td className="py-2">
                <AnimatedNumber value={s.noindex} pending={pending} />
              </td>
              <td className="py-2">
                {pending ? (
                  <AnimatedNumber value={0} format={(n) => `${n}%`} pending />
                ) : g ? (
                  indexCell(g.indexRate, g.pagesInSearch, g.published)
                ) : (
                  <span className="text-muted">Connect GSC</span>
                )}
              </td>
              <td className="py-2 font-mono text-xs">
                {g?.avgPosition != null ? g.avgPosition.toFixed(1) : "-"}
              </td>
              <td className="py-2 font-mono text-xs">
                {g?.ctr != null ? pctDisplay(g.ctr, 2) : "-"}
              </td>
              <td className="py-2">≥70%</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
