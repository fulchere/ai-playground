"use client";

import { PseoCta } from "@/components/pseo/PseoCta";

type ScreenshotCtaProps = {
  slug: string;
  placement?: "above_fold" | "footer";
};

export function ScreenshotCta({ slug, placement = "footer" }: ScreenshotCtaProps) {
  return (
    <PseoCta
      className="mt-4"
      bordered={placement !== "above_fold"}
      primaryLabel="Get API key"
      primaryHref="/signup?ref=screenshot"
      secondaryLabel="API docs"
      secondaryHref="/docs"
      viewEvent="screenshot_cta_view"
      clickEvent="screenshot_cta_click"
      eventProps={{ slug, placement }}
    />
  );
}
