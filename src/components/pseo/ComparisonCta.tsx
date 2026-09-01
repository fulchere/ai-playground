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
    trackGrowthEvent("comparison_cta_view", {
      competitor,
      placement,
      variant: chosen.id,
    });
  }, [competitor, placement]);

  return (
    <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-border pt-6">
      <p className="text-sm text-muted">Try ForgeKit — 250 credits included</p>
      <Link
        href={variant.href}
        className="btn-primary pressable inline-flex rounded-md px-4 py-2 text-sm font-medium"
        onClick={() =>
          trackGrowthEvent("comparison_cta_click", {
            competitor,
            placement,
            variant: variant.id,
          })
        }
      >
        {variant.label}
      </Link>
    </div>
  );
}
