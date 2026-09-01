"use client";

import { PseoCta } from "@/components/pseo/PseoCta";

type IntegrationCtaProps = {
  integration: string;
  placement?: "quick_start" | "footer";
};

export function IntegrationCta({
  integration,
  placement = "quick_start",
}: IntegrationCtaProps) {
  return (
    <PseoCta
      className="mt-8"
      primaryLabel="Get API key"
      primaryHref="/signup?ref=integration"
      secondaryLabel="API documentation"
      secondaryHref="/docs"
      viewEvent="integration_cta_view"
      clickEvent="integration_cta_click"
      eventProps={{ integration, placement }}
    />
  );
}
