"use client";

import Link from "next/link";
import { m } from "motion/react";
import {
  CREDIT_PACKS,
  formatPerUnitPayg,
  SIGNUP_CREDITS,
  PAYG_USD_PER_CREDIT,
} from "@/lib/pricing";
import {
  X402_HOME_SAMPLES,
  X402_NETWORK_LABEL,
} from "@/lib/marketing/x402-home";
import { CreditPackGrid } from "@/components/pricing/CreditPackGrid";
import { UsageCalculator } from "@/components/pricing/UsageCalculator";
import { EASE_OUT } from "@/lib/motion";

export function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <m.div
        initial={{ opacity: 0, transform: "translateY(6px)" }}
        whileInView={{ opacity: 1, transform: "translateY(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="max-w-xl"
      >
        <h2 className="text-2xl font-semibold tracking-[-0.012em]">Pricing</h2>
        <p className="mt-3 text-muted">
          Pay as you go. Buy credit packs when you need more — or use x402 USDC per call with no account.
        </p>
      </m.div>

      <div className="mt-10">
        <UsageCalculator />
      </div>

      <div className="mt-12 grid gap-px border border-border bg-border lg:grid-cols-2">
        <div className="flex flex-col bg-background p-6">
          <h3 className="text-lg font-semibold">Free</h3>
          <p className="mt-1 text-sm text-muted">
            Integrate and evaluate, no credit card required.
          </p>
          <div className="mt-6">
            <span className="text-4xl font-bold tabular-nums">$0</span>
          </div>
          <p className="mt-2 font-mono text-sm tabular-nums text-muted">
            {SIGNUP_CREDITS.toLocaleString()} credits to start
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted">
            <li>20 req/min</li>
            <li>Watermark on outputs</li>
            <li>MCP server access</li>
          </ul>
          <Link
            href="/signup"
            className="pressable mt-auto inline-flex w-full items-center justify-center rounded-md border border-border py-2.5 text-sm font-medium hover:border-foreground/40"
          >
            Start free
          </Link>
        </div>

        <div className="flex flex-col bg-background p-6">
          <h3 className="text-lg font-semibold">Paid</h3>
          <p className="mt-1 text-sm text-muted">
            Prepaid credits. No watermark, higher rate limits.
          </p>
          <div className="mt-6">
            <span className="text-4xl font-bold tabular-nums">
              ${CREDIT_PACKS[0]!.priceUsd}
            </span>
            <span className="text-muted">+</span>
          </div>
          <p className="mt-2 font-mono text-sm tabular-nums text-muted">
            from {CREDIT_PACKS[0]!.credits.toLocaleString()} credits
          </p>
          {(() => {
            const perUnit = formatPerUnitPayg();
            return (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                ≈ {perUnit.screenshot}/screenshot · {perUnit.pdf}/PDF ·{" "}
                {perUnit.og}/OG · {perUnit.qr}/QR
              </p>
            );
          })()}
          <ul className="mt-6 space-y-2 text-sm text-muted">
            <li>80 req/min</li>
            <li>No watermark</li>
            <li>Auto-refill available</li>
          </ul>
          <Link
            href="/signup"
            className="pressable btn-primary mt-auto inline-flex w-full items-center justify-center rounded-md py-2.5 text-sm font-medium"
          >
            Get API key
          </Link>
        </div>
      </div>

      <CreditPackGrid />

      <p className="mt-8 text-sm text-muted">
        <span className="font-medium text-foreground">Agent / x402 pricing.</span>{" "}
        Pay per request with USDC on {X402_NETWORK_LABEL}. QR from{" "}
        {X402_HOME_SAMPLES.qr}, screenshot from {X402_HOME_SAMPLES.screenshot}. No account
        required.{" "}
        <Link href="/docs" className="text-accent hover:underline">
          Docs
        </Link>
      </p>

      <p className="mt-4 text-sm text-muted">
        ~${PAYG_USD_PER_CREDIT}/credit at the $10 pack. 6,000 screenshots for $10 vs $79 at
        ScreenshotOne.
      </p>
    </section>
  );
}
