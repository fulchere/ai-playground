"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent } from "motion/react";
import { useBoundedPointerContext } from "@/components/home/BoundedPointerContext";

const GRID_SPACING = 24;
const INFLUENCE_RADIUS = 120;
const MAX_SCALE = 1.4;
const BASE_COLOR = "#5c3a20";
const ACCENT_COLOR = "#ff4801";
const MAX_ALPHA = 0.25;

const MAX_DPR = 1.5;

type HeroDotGridProps = {
  visible?: boolean;
};

type Dot = { x: number; y: number; baseRadius: number };

function capDpr(): number {
  return Math.min(window.devicePixelRatio || 1, MAX_DPR);
}

export function HeroDotGrid({ visible = true }: HeroDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { interactive, active, px, py } = useBoundedPointerContext();
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const dotsRef = useRef<Dot[]>([]);

  useMotionValueEvent(px, "change", (x) => {
    pointerRef.current.x = x;
  });

  useMotionValueEvent(py, "change", (y) => {
    pointerRef.current.y = y;
  });

  useEffect(() => {
    pointerRef.current.active = active;
  }, [active]);

  useEffect(() => {
    if (!interactive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const buildGrid = (width: number, height: number) => {
      const dots: Dot[] = [];
      const cols = Math.ceil(width / GRID_SPACING) + 1;
      const rows = Math.ceil(height / GRID_SPACING) + 1;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          dots.push({
            x: col * GRID_SPACING,
            y: row * GRID_SPACING,
            baseRadius: 1,
          });
        }
      }
      dotsRef.current = dots;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = capDpr();
      const { width, height } = parent.getBoundingClientRect();
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid(width, height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    return () => ro.disconnect();
  }, [interactive]);

  useEffect(() => {
    if (!interactive || !active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const { width, height } = parent.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      const { x: cx, y: cy, active: isActive } = pointerRef.current;
      const radiusSq = INFLUENCE_RADIUS * INFLUENCE_RADIUS;

      for (const dot of dotsRef.current) {
        let scale = 1;
        let color = BASE_COLOR;

        if (isActive) {
          const dx = dot.x - cx;
          const dy = dot.y - cy;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const t = 1 - Math.sqrt(distSq) / INFLUENCE_RADIUS;
            scale = 1 + t * (MAX_SCALE - 1);
            if (t > 0.85) color = ACCENT_COLOR;
          }
        }

        ctx.globalAlpha = isActive && scale > 1 ? MAX_ALPHA : MAX_ALPHA * 0.5;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.baseRadius * scale, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }

      if (isActive && !document.hidden) {
        raf = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (pointerRef.current.active) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [interactive, active]);

  if (!interactive || !visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 opacity-25"
      aria-hidden
    />
  );
}
