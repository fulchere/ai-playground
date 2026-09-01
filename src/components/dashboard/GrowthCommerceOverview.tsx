"use client";

import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { formatUsdcMicro } from "@/lib/api/catalog";

export type CommerceOverviewProps = {
  catalogMetrics: Array<{
    apiKeyCalls: number;
    creditsUsed: number;
    uniqueUsers: number;
    x402Challenges: number;
    x402Settled: number;
    x402UsdcMicro: number;
  }>;
  x402Summary: {
    challenges: number;
    settled: number;
    failed: number;
    usdcMicro: number;
    conversionPct: number | null;
  };
  discoveryChallenges?: number;
  lifetimeByOperation: Record<string, number>;
  distinctActiveUsers?: number;
  pending?: boolean;
};

export function GrowthCommerceOverview({
  catalogMetrics,
  x402Summary,
  discoveryChallenges = 0,
  lifetimeByOperation,
  distinctActiveUsers,
  pending = false,
}: CommerceOverviewProps) {
  const apiKeyCalls = catalogMetrics.reduce((s, m) => s + m.apiKeyCalls, 0);
  const creditsUsed = catalogMetrics.reduce((s, m) => s + m.creditsUsed, 0);
  const totalBillable = apiKeyCalls + x402Summary.settled;
  const lifetimeCalls = Object.values(lifetimeByOperation).reduce(
    (s, n) => s + Number(n),
    0,
  );

  const cards: Array<{
    label: string;
    value: number;
    hint: string;
    format?: (n: number) => string;
  }> = [
    {
      label: "Billable API calls",
      value: totalBillable,
      hint: "API key + x402 settled",
    },
    {
      label: "Credits consumed",
      value: creditsUsed,
      format: (n: number) =>
        n.toLocaleString(undefined, { maximumFractionDigits: 1 }),
      hint: "API key path",
    },
    {
      label: "x402 USDC volume",
      value: x402Summary.usdcMicro,
      format: formatUsdcMicro,
      hint: "Settled only",
    },
    {
      label: "x402 settlements",
      value: x402Summary.settled,
      hint:
        x402Summary.conversionPct != null
          ? `${x402Summary.conversionPct}% challenge→settle`
          : "No challenges yet",
    },
    {
      label: "402 challenges",
      value: x402Summary.challenges,
      hint:
        discoveryChallenges > 0
          ? `${discoveryChallenges} scanner probes on /api excluded`
          : `${x402Summary.failed} failed verify/settle`,
    },
    {
      label: "Active API users",
      value:
        distinctActiveUsers ??
        catalogMetrics.reduce((s, m) => s + m.uniqueUsers, 0),
      hint: "Distinct users with API calls",
    },
    {
      label: "Lifetime API calls",
      value: lifetimeCalls,
      hint: "All-time from public_stats",
    },
  ];

  return (
    <section>
      <h2 className="font-semibold tracking-tight">Commerce overview</h2>
      <p className="mt-1 text-sm text-muted">
        Per-API usage, credits, and x402 USDC for the selected window.
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="border border-border bg-card p-4">
            <dt className="ui-label">{card.label}</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums">
              <AnimatedNumber
                value={card.value}
                format={card.format}
                pending={pending}
              />
            </dd>
            <dd className="mt-0.5 text-[10px] text-muted">{card.hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
