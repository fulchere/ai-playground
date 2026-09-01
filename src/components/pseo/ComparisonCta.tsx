"use client";

import { useEffect, useState } from "react";
import { PseoCta, PSEO_SUPPORTING_LINE } from "@/components/pseo/PseoCta";
import { trackGrowthEvent } from "@/lib/analytics/events";

const VARIANTS = [
  { id: "start-free", label: "Start free", href: "/signup" },
  { id: "get-api-key", label: "Get API key", href: "/signup?ref=comparison" },
  { id: "try-forgekit", label: "Try ForgeKit", href: "/docs" },
] as const;

type ComparisonCtaProps = {
  competitor: string;
  placement?: "above_fold" | "below_table";
  migrationHref?: string;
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

export function ComparisonCta({
  competitor,
  placement = "below_table",
  migrationHref,
}: ComparisonCtaProps) {
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]>(VARIANTS[0]);
  const eventProps = { competitor, placement, variant: variant.id };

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
    <PseoCta
      className="mt-8"
      supportingLine={`Try ForgeKit — ${PSEO_SUPPORTING_LINE}`}
      primaryLabel={variant.label}
      primaryHref={variant.href}
      secondaryLabel={migrationHref ? "View migration guide" : undefined}
      secondaryHref={migrationHref}
      clickEvent="comparison_cta_click"
      eventProps={eventProps}
    />
  );
}
