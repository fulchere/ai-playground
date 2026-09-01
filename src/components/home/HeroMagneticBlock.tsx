"use client";

import { useEffect } from "react";
import {
  m,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
} from "motion/react";
import { springCursor } from "@/lib/motion";
import { useBoundedPointerContext } from "@/components/home/BoundedPointerContext";

type HeroMagneticBlockProps = {
  children: React.ReactNode;
  className?: string;
  /** Normalized center X (0–1) within viewport */
  centerX: number;
  /** Normalized center Y (0–1) within viewport */
  centerY: number;
  maxOffset?: number;
  strength?: number;
  /** When false, block stays static (assemble-only mode) */
  magneticEnabled?: boolean;
};

export function HeroMagneticBlock({
  children,
  className,
  centerX,
  centerY,
  maxOffset = 18,
  strength = 0.35,
  magneticEnabled = true,
}: HeroMagneticBlockProps) {
  const { interactive, active, springX, springY } = useBoundedPointerContext();
  const magnetic = interactive && magneticEnabled;
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const offsetX = useSpring(targetX, springCursor);
  const offsetY = useSpring(targetY, springCursor);

  useMotionValueEvent(springX, "change", (px) => {
    if (!magnetic || !active) return;
    targetX.set((px - centerX) * strength * maxOffset);
  });

  useMotionValueEvent(springY, "change", (py) => {
    if (!magnetic || !active) return;
    targetY.set((py - centerY) * strength * maxOffset);
  });

  useEffect(() => {
    if (!active) {
      targetX.set(0);
      targetY.set(0);
    }
  }, [active, targetX, targetY]);

  const transform = useMotionTemplate`translate3d(${offsetX}px, ${offsetY}px, 0)`;

  if (!magnetic) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div className={className} style={{ transform }}>
      {children}
    </m.div>
  );
}
