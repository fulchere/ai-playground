"use client";

import { m } from "motion/react";
import { EASE_OUT } from "@/lib/motion";

type HeroCaptureScanLineProps = {
  active: boolean;
};

export function HeroCaptureScanLine({ active }: HeroCaptureScanLineProps) {
  if (!active) return null;

  return (
    <m.div
      className="pointer-events-none absolute inset-x-0 z-20 h-[2px] bg-accent/35 shadow-[0_0_12px_2px_rgba(255,72,1,0.25)]"
      initial={{ top: "0%", opacity: 0 }}
      animate={{
        top: ["0%", "100%"],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        duration: 1.2,
        ease: EASE_OUT,
        times: [0, 0.05, 0.9, 1],
      }}
      aria-hidden
    />
  );
}
