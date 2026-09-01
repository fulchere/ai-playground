"use client";

import { useMemo, useState } from "react";
import {
  calculateCredits,
  CREDIT_PACKS,
  estimatePaygCost,
  recommendPack,
  type UsageEstimate,
} from "@/lib/pricing";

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

export function UsageCalculator() {
  const [usage, setUsage] = useState<UsageEstimate>(DEFAULT_USAGE);

  const creditsNeeded = useMemo(() => calculateCredits(usage), [usage]);
  const recommendedPack = useMemo(
    () => recommendPack(creditsNeeded),
    [creditsNeeded],
  );
  const paygCost = estimatePaygCost(creditsNeeded);

  return (
    <div className="border border-border bg-card p-6">
      <h3 className="font-semibold">Estimate your usage</h3>
      <p className="mt-1 text-sm text-muted">
        Drag sliders to see monthly credit needs and suggested pack.
      </p>

      <div className="mt-6 space-y-5">
        {SLIDERS.map((slider) => (
          <div key={slider.key}>
            <div className="flex justify-between text-sm">
              <label htmlFor={slider.key}>{slider.label}</label>
              <span className="font-mono tabular-nums text-muted">
                {usage[slider.key].toLocaleString()}
              </span>
            </div>
            <input
              id={slider.key}
              type="range"
              min={0}
              max={slider.max}
              step={slider.step}
              value={usage[slider.key]}
              onChange={(e) =>
                setUsage((u) => ({
                  ...u,
                  [slider.key]: Number(e.target.value),
                }))
              }
              className="mt-2 w-full"
            />
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
        <div>
          <p className="text-sm text-muted">Credits needed</p>
          <p className="text-2xl font-semibold tabular-nums">
            {creditsNeeded.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted">PAYG cost</p>
          <p className="text-2xl font-semibold tabular-nums">
            ${paygCost.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted">Suggested pack</p>
          <p className="text-2xl font-semibold">
            ${recommendedPack.priceUsd}{" "}
            <span className="text-base font-normal text-muted">
              ({recommendedPack.credits.toLocaleString()} cr)
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
