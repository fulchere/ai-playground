"use client";

import { motion, useMotionTemplate, useTransform } from "motion/react";
import { useBoundedPointerContext } from "@/components/home/BoundedPointerContext";
import { HeroWireframeScene } from "@/components/home/HeroWireframeScene";

type HeroSpotlightRevealProps = {
  liveSrc?: string | null;
  live?: boolean;
};

export function HeroSpotlightReveal({
  liveSrc,
  live = false,
}: HeroSpotlightRevealProps) {
  const { interactive, active, springX, springY } = useBoundedPointerContext();

  const spotX = useTransform(springX, (v) => `${v * 100}%`);
  const spotY = useTransform(springY, (v) => `${v * 100}%`);

  const maskImage = useMotionTemplate`radial-gradient(circle 140px at ${spotX} ${spotY}, black 0%, transparent 70%)`;

  if (!interactive) return null;

  const showLive = live && liveSrc;

  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{
        WebkitMaskImage: maskImage,
        maskImage,
        opacity: active ? 1 : 0,
      }}
      aria-hidden
    >
      {showLive ? (
        // eslint-disable-next-line @next/next/no-img-element -- live capture may be data: or CDN URL
        <img
          src={liveSrc}
          alt=""
          width={1280}
          height={720}
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <HeroWireframeScene variant="filled" />
      )}
    </motion.div>
  );
}
