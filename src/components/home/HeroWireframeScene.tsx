"use client";

import { HeroMagneticBlock } from "@/components/home/HeroMagneticBlock";

type HeroWireframeSceneProps = {
  variant?: "wireframe" | "filled";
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

function Block({
  variant,
  magnetic,
  positionClass,
  shapeClass,
  filledClassName,
}: {
  variant: "wireframe" | "filled";
  magnetic: (typeof LAYOUT)[keyof typeof LAYOUT];
  positionClass: string;
  shapeClass: string;
  filledClassName?: string;
}) {
  const filled = variant === "filled";
  return (
    <HeroMagneticBlock
      centerX={magnetic.centerX}
      centerY={magnetic.centerY}
      className={`absolute ${positionClass}`}
    >
      <div
        className={`h-full w-full ${shapeClass} ${filled && filledClassName ? filledClassName : ""}`}
        aria-hidden
      />
    </HeroMagneticBlock>
  );
}

export function HeroWireframeScene({
  variant = "wireframe",
}: HeroWireframeSceneProps) {
  const filled = variant === "filled";

  return (
    <div
      className="pointer-events-none absolute inset-0 bg-[#140400]"
      aria-hidden
    >
      <Block
        variant={variant}
        magnetic={LAYOUT.navPill}
        positionClass="left-[5%] top-[6%] h-[5%] w-[14%]"
        shapeClass="rounded-md border border-border-subtle bg-[#1a0800]"
        filledClassName="bg-surface-raised"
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
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.subLine1}
        positionClass="left-[22.5%] top-[31%] h-[2.5%] w-[38%]"
        shapeClass={filled ? "bg-[#2a1000]" : "bg-border"}
      />
      <Block
        variant={variant}
        magnetic={LAYOUT.subLine2}
        positionClass="left-[22.5%] top-[36%] h-[2.5%] w-[28%]"
        shapeClass={filled ? "bg-[#2a1000]" : "bg-border"}
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.card1}
        positionClass="left-[5%] top-[44%] h-[22%] w-[28%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
        filledClassName="shadow-[inset_1px_0_0_var(--color-accent)]"
      />
      <Block
        variant={variant}
        magnetic={LAYOUT.card2}
        positionClass="left-[36%] top-[44%] h-[22%] w-[28%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
      />
      <Block
        variant={variant}
        magnetic={LAYOUT.card3}
        positionClass="left-[67%] top-[44%] h-[22%] w-[28%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
      />

      <Block
        variant={variant}
        magnetic={LAYOUT.footer}
        positionClass="left-[5%] top-[70%] h-[18%] w-[90%]"
        shapeClass={`border border-border ${filled ? "bg-surface-raised" : "bg-transparent"}`}
      />

      {!filled ? (
        <p className="absolute bottom-[3%] right-[4%] font-mono text-[10px] text-muted">
          Made with ForgeKit
        </p>
      ) : null}
    </div>
  );
}
