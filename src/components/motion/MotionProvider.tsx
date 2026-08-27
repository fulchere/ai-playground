"use client";

import { MotionConfig } from "motion/react";
import { EASE_OUT } from "@/lib/motion";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.25, ease: EASE_OUT }}
    >
      {children}
    </MotionConfig>
  );
}
