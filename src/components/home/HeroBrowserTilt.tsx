"use client";

import { forwardRef } from "react";
import { motion, useMotionTemplate, useTransform } from "motion/react";
import { useBoundedPointerContext } from "@/components/home/BoundedPointerContext";

type HeroBrowserTiltProps = {
  children: React.ReactNode;
};

export const HeroBrowserTilt = forwardRef<HTMLDivElement, HeroBrowserTiltProps>(
  function HeroBrowserTilt({ children }, ref) {
    const { interactive, springX, springY } = useBoundedPointerContext();

    const rotateX = useTransform(springY, [0, 1], [6, -6]);
    const rotateY = useTransform(springX, [0, 1], [-8, 8]);

    const shellTransform = useMotionTemplate`perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    if (!interactive) {
      return (
        <div ref={ref} className="[transform-style:preserve-3d]">
          {children}
        </div>
      );
    }

    return (
      <motion.div
        className="[transform-style:preserve-3d]"
        style={{ transform: shellTransform }}
      >
        <div ref={ref}>{children}</div>
      </motion.div>
    );
  },
);
