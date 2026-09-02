"use client";

import type { ReactNode } from "react";

import { AnimatedNumber, AnimatedText } from "@/components/motion/AnimatedNumber";
import { PilotGateBadge } from "@/components/dashboard/PilotGateBadge";
import { PseoPageStatsGrid, PseoSegmentTable } from "@/components/dashboard/PseoStatsBlocks";
import { PseoMetricCard } from "@/components/dashboard/PseoMetricCard";
import { PseoGscKpiRow } from "@/components/dashboard/PseoGscKpiRow";
import { PseoPanel } from "@/components/dashboard/PseoPanel";
import {
  PLACEHOLDER_POSITION_BUCKETS,
  PLACEHOLDER_SEGMENTS,
} from "@/lib/dashboard/pseo-placeholders";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { chartColors as CHART_COLORS } from "@/lib/chart-colors";

function QueueCardsShell({ pending }: { pending: boolean }) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-4">
      <PseoMetricCard label="Pending" value={0} pending={pending} />
      <div className="rounded-lg border border-border p-4">
        <p className="text-xs text-muted">Next scheduled</p>
        <AnimatedText
          value={null}
          pending={pending}
          className="text-sm font-mono"
        />
      </div>
      <PseoMetricCard
        label="Published this week"
        value={0}
        pending={pending}
        valueClassName="text-2xl font-bold text-green-500"
      />
      <PseoMetricCard label="Prune candidates (dry-run)" value={0} pending={pending} />
    </div>
  );
}

function ChartShellGrid({ pending }: { pending: boolean }) {
  return (
    <div className={`grid gap-6 lg:grid-cols-2${pending ? " opacity-90" : ""}`}>
      <div className="rounded-lg border border-border p-4">
        <p className="text-sm font-medium">28-day performance</p>
        <div className="relative mt-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[]}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
              <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-lg border border-border p-4">
        <p className="text-sm font-medium">Position buckets (pages w/ impressions)</p>
        <div className="relative mt-4 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={PLACEHOLDER_POSITION_BUCKETS}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis dataKey="bucket" tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
              <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} allowDecimals={false} />
              <Bar dataKey="count" fill={CHART_COLORS.position} name="Pages" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-lg border border-border p-4 lg:col-span-2">
        <p className="text-sm font-medium">Index rate history (daily snapshots)</p>
        <div className="relative mt-4 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[]}>
              <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
              <XAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
              <YAxis tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function InspectionGridShell({ pending }: { pending: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-5">
      <PseoMetricCard
        label="True index (PASS)"
        value={0}
        pending={pending}
        valueClassName="mt-1 text-lg font-bold font-mono"
      />
      <PseoMetricCard
        label="Impression index"
        value={0}
        pending={pending}
        valueClassName="mt-1 text-lg font-bold font-mono"
      />
      <PseoMetricCard
        label="Stale crawl (>30d)"
        value={0}
        pending={pending}
        valueClassName="mt-1 text-lg font-bold"
      />
      <PseoMetricCard
        label="Fetch errors"
        value={0}
        pending={pending}
        valueClassName="mt-1 text-lg font-bold"
      />
      <PseoMetricCard
        label="Crawled-not-indexed"
        value={0}
        pending={pending}
        valueClassName="mt-1 text-lg font-bold"
      />
    </div>
  );
}

function PanelSectionShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <PseoPanel title={title} description={description}>
      {children}
    </PseoPanel>
  );
}

export function PseoStatsShell({ pending = true }: { pending?: boolean }) {
  return (
    <>
      <p className="mt-1 text-xs text-muted">
        <AnimatedText value={null} pending={pending} placeholder="Loading data source…" />
      </p>
      <PseoPageStatsGrid
        totalPages={0}
        published={0}
        noindex={0}
        linkCount={0}
        pending={pending}
      />
      <section className="mt-10">
        <h2 className="text-lg font-semibold">Publish queue</h2>
        <QueueCardsShell pending={pending} />
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Batch</th>
              <th className="py-2 text-left">Template</th>
              <th className="py-2 text-left">Pending</th>
              <th className="py-2 text-left">Published</th>
              <th className="py-2 text-left">Next</th>
            </tr>
          </thead>
          <tbody />
        </table>
      </section>
    </>
  );
}

export function PseoGscShell({ pending = true }: { pending?: boolean }) {
  return (
    <>
      <section className="mt-10">
        <h2 className="text-lg font-semibold">Google Search Console</h2>
        <p className="mt-1 text-xs text-muted">
          <AnimatedText value={null} pending={pending} placeholder="Loading GSC metadata…" />
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <PilotGateBadge
            label="Indexation (pages w/ impressions)"
            current={null}
            target={0.7}
            passed={null}
            pending={pending}
          />
          <PilotGateBadge
            label="CTR informational"
            current={null}
            target={0.015}
            passed={null}
            pending={pending}
          />
          <PilotGateBadge
            label="CTR commercial"
            current={null}
            target={0.025}
            passed={null}
            pending={pending}
          />
        </div>
        <PseoGscKpiRow
          clicks={0}
          impressions={0}
          ctr={null}
          avgPosition={null}
          pending={pending}
        />
        <div className="mt-8">
          <ChartShellGrid pending={pending} />
        </div>

        <div className="mt-10 space-y-10">
          <PanelSectionShell
            title="Indexation health"
            description="URL Inspection verdicts, sitemap status, and pages missing impressions"
          >
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-semibold">URL Inspection</h3>
                <div className="relative mt-3 min-h-[120px]">
                  <InspectionGridShell pending={pending} />
                </div>
              </div>
              <div>
                <h3 className="text-base font-semibold">Sitemaps</h3>
                <div className="mt-3 min-h-[80px]" />
              </div>
              <div>
                <h3 className="text-base font-semibold">
                  Zero-impression pages (
                  <AnimatedNumber value={0} pending={pending} />)
                </h3>
                <div className="mt-3 min-h-[48px]" />
              </div>
            </div>
          </PanelSectionShell>

          <PanelSectionShell
            title="Traffic insights"
            description="Search queries, audience breakdown, and near-real-time activity"
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="h-48 rounded-lg border border-border" />
              <div className="h-48 rounded-lg border border-border" />
            </div>
            <div className="mt-6 h-48 rounded-lg border border-border" />
          </PanelSectionShell>

          <PanelSectionShell
            title="Quality"
            description="Field Core Web Vitals and on-site engagement by path prefix"
          >
            <div className="min-h-[80px] text-sm text-muted">
              <AnimatedText value={null} pending={pending} placeholder="Loading quality metrics…" />
            </div>
          </PanelSectionShell>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Per-template segments</h2>
        <p className="mt-1 text-sm text-muted">
          Published counts and GSC index rate by template — target ≥70% indexation
        </p>
        <PseoSegmentTable segments={PLACEHOLDER_SEGMENTS} pending={pending} />
      </section>

      <p className="mt-8 text-sm text-muted">
        Static build indexable URLs: ~<AnimatedNumber value={0} pending={pending} />.
        Competitors in DB: <AnimatedNumber value={0} pending={pending} />.
        Data points: <AnimatedNumber value={0} pending={pending} />.
      </p>
    </>
  );
}
