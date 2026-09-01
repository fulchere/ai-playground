"use client";

import { m } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { HeroMagneticBlock } from "@/components/home/HeroMagneticBlock";

type HeroWireframeSceneProps = {
  variant?: "wireframe" | "filled";
  /** Stagger blocks in on mount */
  assemble?: boolean;
  /** Enable cursor-driven magnetic drift */
  magneticEnabled?: boolean;
  className?: string;
};

/** Layout positions derived from hero-poster.webp (1280×720 viewport). */
const LAYOUT = {
  navPill: { centerX: 0.12, centerY: 0.1 },
  headline: { centerX: 0.5, centerY: 0.24 },
  subLine1: { centerX: 0.42, centerY: 0.34 },
  subLine2: { centerX: 0.36, centerY: 0.39 },
  card1: { centerX: 0.21, centerY: 0.56 },
  card2: { centerX: 0.5, centerY: 0.56 },
  card3: { centerX: 0.79, centerY: 0.56 },
  footer: { centerX: 0.5, centerY: 0.78 },
} as const;

const assembleContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const assembleItem = {
  hidden: { opacity: 0, transform: "translateY(4px)" },
  show: {
    opacity: 1,
    transform: "translateY(0px)",
    transition: { duration: 0.25, ease: EASE_OUT },
  },
};

function Block({
  variant,
  magnetic,
  positionClass,
  shapeClass,
  filledClassName,
  magneticEnabled,
  assemble,
}: {
  variant: "wireframe" | "filled";
  magnetic: (typeof LAYOUT)[keyof typeof LAYOUT];
  positionClass: string;
  shapeClass: string;
  filledClassName?: string;
  magneticEnabled: boolean;
  assemble: boolean;
}) {
  const filled = variant === "filled";

  const content = (
    <HeroMagneticBlock
      centerX={magnetic.centerX}
      centerY={magnetic.centerY}
      magneticEnabled={magneticEnabled}
      className="h-full w-full"
    >
      <div
        className={`h-full w-full ${shapeClass} ${filled && filledClassName ? filledClassName : ""}`}
        aria-hidden
      />
    </HeroMagneticBlock>
  );

  if (assemble) {
    return (
      <m.div
        variants={assembleItem}
        className={`absolute ${positionClass}`}
      >
        {content}
      </m.div>
    );
  }

  return (
    <div className={`absolute ${positionClass}`}>
      {content}
    </div>
  );
}

export function HeroWireframeScene({
  variant = "wireframe",
  assemble = false,
  magneticEnabled = false,
  className = "",
}: HeroWireframeSceneProps) {
  const filled = variant === "filled";

  const blocks = (
    <>
      <Block
        variant={variant}
        magnetic={LAYOUT.navPill}
        positionClass="left-[5%] top-[6%] h-[5%] w-[14%]"
        shapeClass="rounded-md border border-border-subtle bg-[#1a0800]"
        filledClassName="bg-surface-raised"
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.headline}
        positionClass="left-[22.5%] top-[17%] h-[11%] w-[55%]"
        shapeClass={
          filled
            ? "border border-border bg-surface-raised"
            : "bg-foreground"
        }
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.subLine1}
        positionClass="left-[22.5%] top-[31%] h-[2.5%] w-[38%]"
        shapeClass={filled ? "bg-[#2a1000]" : "bg-border"}
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />
      <Block
        variant={variant}
        magnetic={LAYOUT.subLine2}
        positionClass="left-[22.5%] top-[36%] h-[2.5%] w-[28%]"
        shapeClass={filled ? "bg-[#2a1000]" : "bg-border"}
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.card1}
        positionClass="left-[5%] top-[44%] h-[22%] w-[28%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
        filledClassName="shadow-[inset_1px_0_0_var(--color-accent)]"
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />
      <Block
        variant={variant}
        magnetic={LAYOUT.card2}
        positionClass="left-[36%] top-[44%] h-[22%] w-[28%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />
      <Block
        variant={variant}
        magnetic={LAYOUT.card3}
        positionClass="left-[67%] top-[44%] h-[22%] w-[28%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.footer}
        positionClass="left-[5%] top-[70%] h-[18%] w-[90%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
        magneticEnabled={magneticEnabled}
        assemble={assemble}
      />
    </>
  );

  return (
    <div
      className={`pointer-events-none absolute inset-0 bg-[#140400] ${className}`}
      aria-hidden
    >
      {assemble ? (
        <m.div
          className="absolute inset-0"
          variants={assembleContainer}
          initial="hidden"
          animate="show"
        >
          {blocks}
        </m.div>
      ) : (
        blocks
      )}

      {!filled ? (
        <p className="absolute bottom-[3%] right-[4%] font-mono text-[10px] text-muted">
          Made with ForgeKit
        </p>
      ) : null}
    </div>
  );
}
