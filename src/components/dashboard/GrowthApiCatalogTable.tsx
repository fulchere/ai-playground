"use client";

import { Fragment, useMemo, useState } from "react";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { formatUsdcMicro } from "@/lib/api/catalog";

export type CatalogMetricRow = {
  operation: string;
  label: string;
  endpoint: string;
  category: string;
  creditWeight: number | null;
  x402Price: string;
  apiKeyCalls: number;
  creditsUsed: number;
  uniqueUsers: number;
  x402Challenges: number;
  x402Settled: number;
  x402Failed: number;
  x402UsdcMicro: number;
  conversionPct: number | null;
  lifetimeCalls: number;
};

type SortKey =
  | "label"
  | "apiKeyCalls"
  | "creditsUsed"
  | "x402Settled"
  | "x402UsdcMicro"
  | "x402Challenges";

const CATEGORY_ORDER = ["media", "shipping", "compute"] as const;

export function GrowthApiCatalogTable({
  rows,
  pending = false,
}: {
  rows: CatalogMetricRow[];
  pending?: boolean;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("apiKeyCalls");
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      if (typeof av === "string" && typeof bv === "string") {
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      const an = Number(av);
      const bn = Number(bv);
      return sortAsc ? an - bn : bn - an;
    });
    return copy;
  }, [rows, sortKey, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  }

  function th(key: SortKey, label: string) {
    const active = sortKey === key;
    return (
      <th className="px-3 py-2 text-left">
        <button
          type="button"
          onClick={() => toggleSort(key)}
          className={`font-mono text-[10px] uppercase tracking-wider ${
            active ? "text-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          {label}
          {active ? (sortAsc ? " ↑" : " ↓") : ""}
        </button>
      </th>
    );
  }

  const byCategory = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: sorted.filter((r) => r.category === cat),
  }));

  return (
    <section className="border border-border bg-card p-4">
      <h2 className="font-semibold tracking-tight">API catalog</h2>
      <p className="mt-1 text-sm text-muted">
        All product endpoints - API key credits and x402 USDC side by side.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-border">
              {th("label", "API")}
              <th className="px-3 py-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">
                Endpoint
              </th>
              <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-wider text-muted">
                Credits
              </th>
              <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-wider text-muted">
                x402
              </th>
              {th("apiKeyCalls", "Key calls")}
              {th("creditsUsed", "Credits used")}
              {th("x402Settled", "x402 paid")}
              {th("x402UsdcMicro", "USDC")}
              {th("x402Challenges", "402s")}
              <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-wider text-muted">
                Conv %
              </th>
              <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-wider text-muted">
                Lifetime
              </th>
            </tr>
          </thead>
          <tbody>
            {byCategory.map(({ category, items }) => (
              <Fragment key={category}>
                <tr className="bg-background/50">
                  <td
                    colSpan={11}
                    className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted"
                  >
                    {category}
                  </td>
                </tr>
                {items.map((row) => (
                  <tr
                    key={row.operation}
                    className="border-b border-border/50 hover:bg-background/30"
                  >
                    <td className="px-3 py-2 font-medium">{row.label}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted">
                      {row.endpoint}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {row.creditWeight ?? "-"}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {row.x402Price}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      <AnimatedNumber
                        value={row.apiKeyCalls}
                        pending={pending}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      <AnimatedNumber
                        value={row.creditsUsed}
                        format={(n) =>
                          n.toLocaleString(undefined, {
                            maximumFractionDigits: 1,
                          })
                        }
                        pending={pending}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      <AnimatedNumber
                        value={row.x402Settled}
                        pending={pending}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      <AnimatedNumber
                        value={row.x402UsdcMicro}
                        format={formatUsdcMicro}
                        pending={pending}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      <AnimatedNumber
                        value={row.x402Challenges}
                        pending={pending}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {row.conversionPct != null ? (
                        <AnimatedNumber
                          value={row.conversionPct}
                          format={(n) => `${n}%`}
                          pending={pending}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-muted">
                      <AnimatedNumber
                        value={row.lifetimeCalls}
                        pending={pending}
                      />
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
