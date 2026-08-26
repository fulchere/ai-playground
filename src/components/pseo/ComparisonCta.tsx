"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { trackGrowthEvent } from "@/lib/analytics/events";

const VARIANTS = [
  { id: "start-free", label: "Start free", href: "/signup" },
  { id: "get-api-key", label: "Get API key", href: "/signup?ref=comparison" },
  { id: "try-forgekit", label: "Try ForgeKit", href: "/docs" },
] as const;

type ComparisonCtaProps = {
  competitor: string;
  placement?: "above_fold" | "below_table";
};

function pickVariant(): (typeof VARIANTS)[number] {
  if (typeof window === "undefined") return VARIANTS[0];
  const stored = window.localStorage.getItem("fk_cta_variant");
  const found = VARIANTS.find((v) => v.id === stored);
  if (found) return found;
  const chosen = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
  window.localStorage.setItem("fk_cta_variant", chosen.id);
  return chosen;
}

export function ComparisonCta({ competitor, placement = "below_table" }: ComparisonCtaProps) {
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]>(VARIANTS[0]);

  useEffect(() => {
    const chosen = pickVariant();
    setVariant(chosen);
    trackGrowthEvent("comparison_cta_view", { competitor, placement, variant: chosen.id });
  }, [competitor, placement]);

  return (
    <div className="mt-6 rounded-lg border border-border bg-card p-4">
      <p className="text-sm text-muted">Ready to switch from {competitor}?</p>
      <Link
        href={variant.href}
        className="mt-2 inline-flex rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
        onClick={() =>
          trackGrowthEvent("comparison_cta_click", {
            competitor,
            placement,
            variant: variant.id,
          })
        }
      >
        {variant.label} — 250 credits included
      </Link>
    </div>
  );
}
