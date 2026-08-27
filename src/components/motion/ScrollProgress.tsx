"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** 1px accent line under header (signature motion, not decorative). */
export function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  if (reduceMotion) return null;

  return (
    <motion.div
      style={{ scaleX, originX: 0 }}
      className="fixed inset-x-0 top-14 z-[60] h-px bg-accent"
      aria-hidden
    />
  );
}
