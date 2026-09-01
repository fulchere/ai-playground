"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { GrowthEvent } from "@/lib/analytics/events";
import { trackGrowthEvent } from "@/lib/analytics/events";

import { FREE_TIER_CREDITS } from "@/lib/pricing";

export const PSEO_SUPPORTING_LINE = `${FREE_TIER_CREDITS.toLocaleString()} credits included`;

export type PseoCtaProps = {
  supportingLine?: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  viewEvent?: GrowthEvent;
  clickEvent?: GrowthEvent;
  eventProps?: Record<string, string>;
  bordered?: boolean;
  className?: string;
};

export function PseoCta({
  supportingLine = PSEO_SUPPORTING_LINE,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  viewEvent,
  clickEvent,
  eventProps,
  bordered = true,
  className = "",
}: PseoCtaProps) {
  useEffect(() => {
    if (viewEvent) trackGrowthEvent(viewEvent, eventProps);
  }, [viewEvent, eventProps]);

  return (
    <div
      className={`flex flex-wrap items-center gap-4 ${bordered ? "border-t border-border pt-6" : ""} ${className}`}
    >
      {supportingLine ? <p className="text-sm text-muted">{supportingLine}</p> : null}
      <Link
        href={primaryHref}
        className="btn-primary pressable inline-flex rounded-md px-4 py-2 text-sm font-medium"
        onClick={() => {
          if (clickEvent) trackGrowthEvent(clickEvent, eventProps);
        }}
      >
        {primaryLabel}
      </Link>
      {secondaryLabel && secondaryHref ? (
        <Link
          href={secondaryHref}
          className="text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
        >
          {secondaryLabel}
        </Link>
      ) : null}
    </div>
  );
}
