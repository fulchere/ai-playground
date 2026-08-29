"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent } from "motion/react";
import { useBoundedPointerContext } from "@/components/home/BoundedPointerContext";

const GRID_STEP = 32;
const INFLUENCE_RADIUS = 100;
const MAX_DISPLACE = 14;
const LINE_COLOR = "rgba(74, 42, 16, 0.45)";
const MAX_DPR = 1.5;

type Point = { x: number; y: number; ox: number; oy: number };

function capDpr(): number {
  return Math.min(window.devicePixelRatio || 1, MAX_DPR);
}

export function HeroLineWarp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { interactive, active, px, py } = useBoundedPointerContext();
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const pointsRef = useRef<Point[]>([]);
  const sizeRef = useRef({ width: 0, height: 0, cols: 0, rows: 0 });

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
      const cols = Math.ceil(width / GRID_STEP) + 1;
      const rows = Math.ceil(height / GRID_STEP) + 1;
      const points: Point[] = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * GRID_STEP;
          const y = row * GRID_STEP;
          points.push({ x, y, ox: x, oy: y });
        }
      }
      pointsRef.current = points;
      sizeRef.current = { width, height, cols, rows };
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

    const step = () => {
      const { width, height, cols, rows } = sizeRef.current;
      const { x: cx, y: cy, active: isActive } = pointerRef.current;
      const radiusSq = INFLUENCE_RADIUS * INFLUENCE_RADIUS;
      const points = pointsRef.current;

      for (const p of points) {
        if (isActive) {
          const dx = p.ox - cx;
          const dy = p.oy - cy;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 0) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / INFLUENCE_RADIUS) * MAX_DISPLACE;
            p.x = p.ox + (dx / dist) * force;
            p.y = p.oy + (dy / dist) * force;
          } else {
            p.x += (p.ox - p.x) * 0.12;
            p.y += (p.oy - p.y) * 0.12;
          }
        } else {
          p.x += (p.ox - p.x) * 0.12;
          p.y += (p.oy - p.y) * 0.12;
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = LINE_COLOR;
      ctx.lineWidth = 1;

      // Horizontal lines
      for (let row = 0; row < rows; row++) {
        ctx.beginPath();
        for (let col = 0; col < cols; col++) {
          const p = points[row * cols + col];
          if (col === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Vertical lines
      for (let col = 0; col < cols; col++) {
        ctx.beginPath();
        for (let row = 0; row < rows; row++) {
          const p = points[row * cols + col];
          if (row === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      if (isActive && !document.hidden) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [interactive, active]);

  if (!interactive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0"
      aria-hidden
    />
  );
}
