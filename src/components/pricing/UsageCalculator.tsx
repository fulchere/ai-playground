"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ANNUAL_DISCOUNT,
  calculateCredits,
  estimateMonthlyCost,
  getTierById,
  recommendTier,
  type BillingInterval,
  type UsageEstimate,
} from "@/lib/pricing";
import { EASE_OUT } from "@/lib/motion";

const DEFAULT_USAGE: UsageEstimate = {
  screenshots: 2000,
  pdfs: 200,
  ogImages: 500,
  qrCodes: 1000,
};

type SliderConfig = {
  key: keyof UsageEstimate;
  label: string;
  max: number;
  step: number;
};

const SLIDERS: SliderConfig[] = [
  { key: "screenshots", label: "Screenshots / mo", max: 50000, step: 500 },
  { key: "pdfs", label: "PDFs / mo", max: 10000, step: 100 },
  { key: "ogImages", label: "OG images / mo", max: 20000, step: 250 },
  { key: "qrCodes", label: "QR codes / mo", max: 50000, step: 500 },
];

export function UsageCalculator({
  interval,
  onIntervalChange,
}: {
  interval: BillingInterval;
  onIntervalChange: (interval: BillingInterval) => void;
}) {
  const [usage, setUsage] = useState<UsageEstimate>(DEFAULT_USAGE);

  const creditsNeeded = useMemo(() => calculateCredits(usage), [usage]);
  const recommendedTierId = useMemo(
    () => recommendTier(creditsNeeded),
    [creditsNeeded],
  );
  const recommendedTier = getTierById(recommendedTierId);
  const estimatedCost = estimateMonthlyCost(
    recommendedTier,
    creditsNeeded,
    interval,
  );

  return (
    <div className="border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Usage calculator</h2>
          <p className="mt-1 text-sm text-muted">
            Estimate credits and find your tier
          </p>
        </div>
        <BillingToggle interval={interval} onChange={onIntervalChange} />
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {SLIDERS.map(({ key, label, max, step }) => (
          <label key={key} className="block">
            <div className="mb-2 flex justify-between text-sm">
              <span>{label}</span>
              <span className="font-mono text-muted">
                {usage[key].toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={max}
              step={step}
              value={usage[key]}
              onChange={(e) =>
                setUsage((prev) => ({
                  ...prev,
                  [key]: Number(e.target.value),
                }))
              }
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-accent"
            />
          </label>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-4 border border-accent/20 bg-accent-muted/30 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted">Estimated usage</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
            {Math.ceil(creditsNeeded).toLocaleString()}{" "}
            <span className="text-base font-normal text-muted">credits/mo</span>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-sm text-muted">Recommended tier</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={recommendedTierId}
              initial={{ opacity: 0, transform: "translateY(4px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transform: "translateY(-4px)" }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              <p className="mt-1 text-xl font-semibold">
                <span className="accent-dot-round mr-1.5 inline-block align-middle" aria-hidden />
                {recommendedTier.name}
                {recommendedTier.monthlyPrice > 0 && (
                  <span className="ml-2 font-mono text-base font-normal text-foreground tabular-nums">
                    ~${estimatedCost.toFixed(0)}/mo
                  </span>
                )}
              </p>
              {recommendedTier.monthlyPrice > 0 && creditsNeeded > recommendedTier.creditsPerMonth && (
                <p className="mt-1 text-xs text-muted">
                  Includes overage at ${recommendedTier.overagePerCredit}/credit
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function BillingToggle({
  interval,
  onChange,
}: {
  interval: BillingInterval;
  onChange: (interval: BillingInterval) => void;
}) {
  return (
    <div className="inline-flex border border-border p-1 text-sm">
      <button
        type="button"
        onClick={() => onChange("monthly")}
        className={`px-3 py-1.5 transition-colors duration-150 ${
          interval === "monthly"
            ? "bg-foreground text-background shadow-[inset_1px_0_0_0_var(--color-accent)]"
            : "text-muted hover:text-foreground"
        }`}
      >
        Monthly
      </button>
      <button
        type="button"
        onClick={() => onChange("annual")}
        className={`px-3 py-1.5 transition-colors duration-150 ${
          interval === "annual"
            ? "bg-foreground text-background shadow-[inset_1px_0_0_0_var(--color-accent)]"
            : "text-muted hover:text-foreground"
        }`}
      >
        Annual — Save {Math.round(ANNUAL_DISCOUNT * 100)}%
      </button>
    </div>
  );
}
