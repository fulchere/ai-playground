"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  getDisplayPrice,
  getPerUnitEquivalents,
  PAID_TIERS,
  PRICING_TIERS,
  type BillingInterval,
  type TierId,
} from "@/lib/pricing";
import {
  X402_HOME_SAMPLES,
  X402_NETWORK_LABEL,
} from "@/lib/marketing/x402-home";
import { UsageCalculator } from "@/components/pricing/UsageCalculator";
import { EASE_OUT, staggerContainer, staggerItem } from "@/lib/motion";

const FEATURE_ROWS = [
  { label: "All APIs", key: "apis" as const },
  { label: "Watermark-free", key: "watermark" as const },
  { label: "Rate limit", key: "rate" as const },
  { label: "MCP access", key: "mcp" as const },
  { label: "x402 pay-per-call", key: "x402" as const },
  { label: "Priority queue + SLA", key: "priority" as const },
];

export function PricingSection() {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const [loadingTier, setLoadingTier] = useState<TierId | null>(null);

  async function handleCheckout(tierId: TierId) {
    if (tierId === "developer") {
      window.location.href = "/signup";
      return;
    }

    setLoadingTier(tierId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tierId, interval }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "Checkout unavailable. Configure Stripe env vars.");
      }
    } catch {
      alert("Checkout failed. Try again later.");
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <motion.div
        initial={{ opacity: 0, transform: "translateY(6px)" }}
        whileInView={{ opacity: 1, transform: "translateY(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="max-w-xl"
      >
        <h2 className="text-3xl font-semibold tracking-[-0.012em]">Pricing</h2>
        <p className="mt-3 text-muted">
          One credit pool for all tools. Overage billed per credit on paid plans.
        </p>
      </motion.div>

      <div className="mt-10">
        <UsageCalculator interval={interval} onIntervalChange={setInterval} />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
        className="mt-12 grid gap-px border border-border bg-border lg:grid-cols-4"
      >
        {PRICING_TIERS.map((tier) => {
          const price = getDisplayPrice(tier, interval);
          const perUnit = getPerUnitEquivalents(tier);
          const isPopular = tier.badge === "most-popular";

          return (
            <motion.div
              key={tier.id}
              variants={staggerItem}
              className={`flex flex-col bg-background p-6 ${
                isPopular ? "shadow-[inset_1px_0_0_0_var(--color-accent)]" : ""
              }`}
            >
              {isPopular && (
                <span className="mb-3 flex w-fit items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                  <span className="accent-dot-round" aria-hidden />
                  Recommended
                </span>
              )}

              <h3 className="text-lg font-semibold">{tier.name}</h3>
              <p className="mt-1 text-sm text-muted">{tier.description}</p>

              <div className="mt-6">
                <span className="text-4xl font-bold tabular-nums">${price}</span>
                {tier.monthlyPrice > 0 && (
                  <span className="text-muted">
                    /mo{interval === "annual" ? ", billed annually" : ""}
                  </span>
                )}
              </div>

              <p className="mt-2 font-mono text-sm tabular-nums text-muted">
                {tier.creditsPerMonth.toLocaleString()} credits/mo
              </p>

              {perUnit && (
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  ≈ {perUnit.screenshot}/screenshot · {perUnit.pdf}/PDF ·{" "}
                  {perUnit.og}/OG · {perUnit.qr}/QR
                </p>
              )}

              {tier.overagePerCredit && (
                <p className="mt-1 text-xs text-muted">
                  Overage: ${tier.overagePerCredit}/credit
                </p>
              )}

              <ul className="mt-6 flex-1 space-y-2 text-sm">
                <li>{tier.rateLimitPerMin} req/min</li>
                <li>{tier.watermark ? "Watermark on outputs" : "No watermark"}</li>
                {tier.mcpAccess && <li>MCP + webhooks</li>}
                {tier.priorityQueue && <li>Priority queue · {tier.sla} SLA</li>}
              </ul>

              <button
                type="button"
                onClick={() => handleCheckout(tier.id)}
                disabled={loadingTier === tier.id}
                className={`pressable mt-6 w-full rounded-md py-2.5 text-sm font-medium disabled:opacity-50 ${
                  isPopular
                    ? "btn-primary"
                    : "border border-border hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {loadingTier === tier.id
                  ? "Loading…"
                  : tier.monthlyPrice === 0
                    ? "Start free"
                    : "Subscribe"}
              </button>
            </motion.div>
          );
        })}
      </motion.div>

      <p className="mt-8 text-sm text-muted">
        <span className="font-medium text-foreground">Agent / x402 pricing.</span>{" "}
        Pay per request with USDC on {X402_NETWORK_LABEL}. QR from{" "}
        {X402_HOME_SAMPLES.qr}, OG from {X402_HOME_SAMPLES.og}, screenshot from{" "}
        {X402_HOME_SAMPLES.screenshot}. No account required.{" "}
        <Link href="/docs" className="text-accent hover:underline">
          Docs
        </Link>
        {" · "}
        <Link
          href="/.well-known/agent.json"
          className="text-accent hover:underline"
        >
          agent.json
        </Link>
      </p>

      <p className="mt-4 text-sm text-muted">
        12,000 renders for $49 vs $79 at ScreenshotOne. Same volume, all APIs included.
      </p>

      <FeatureComparison />

      <div className="mt-8">
        <p className="text-sm text-muted">
          Need SSO, invoicing, or custom SLAs?{" "}
          <a
            href="mailto:hello@useforgekit.dev?subject=Enterprise"
            className="text-accent hover:underline"
          >
            Contact us from $499/mo
          </a>
        </p>
      </div>
    </section>
  );
}

function FeatureComparison() {
  const tiers = PRICING_TIERS;

  function cellValue(
    tier: (typeof tiers)[number],
    key: (typeof FEATURE_ROWS)[number]["key"],
  ): string {
    switch (key) {
      case "apis":
        return "✓";
      case "watermark":
        return tier.watermark ? "-" : "✓";
      case "rate":
        return `${tier.rateLimitPerMin}/min`;
      case "mcp":
        return tier.mcpAccess ? "✓" : "-";
      case "x402":
        return "✓";
      case "priority":
        return tier.priorityQueue ? tier.sla ?? "✓" : "-";
    }
  }

  return (
    <div className="mt-16 overflow-x-auto border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-card">
            <th className="px-4 py-3 font-medium text-muted">Feature</th>
            {tiers.map((t) => (
              <th key={t.id} className="px-4 py-3 font-medium">
                {t.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FEATURE_ROWS.map((row) => (
            <tr key={row.key} className="border-b border-border/60">
              <td className="px-4 py-3 text-muted">{row.label}</td>
              {tiers.map((t) => (
                <td key={t.id} className="px-4 py-3">
                  {cellValue(t, row.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { PAID_TIERS };
