"use client";

import { PseoCta } from "@/components/pseo/PseoCta";

type AlternativeCtaProps = {
  competitor: string;
  comparisonHref: string;
  placement?: "post_checklist" | "hero";
};

export function AlternativeCta({
  competitor,
  comparisonHref,
  placement = "post_checklist",
}: AlternativeCtaProps) {
  return (
    <PseoCta
      className="mt-8"
      primaryLabel="Get API key"
      primaryHref="/signup?ref=alternative"
      secondaryLabel="See full comparison"
      secondaryHref={comparisonHref}
      viewEvent="alternative_cta_view"
      clickEvent="alternative_cta_click"
      eventProps={{ competitor, placement }}
    />
  );
}
