"use client";

import {
  useEffect,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "motion/react";
import { springCursor } from "@/lib/motion";

export type BoundedPointerState = {
  /** Fine pointer and motion allowed */
  interactive: boolean;
  /** Pointer is inside the tracked container */
  active: boolean;
  /** Normalized 0–1, sprung */
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  /** Normalized 0–1, raw */
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** Pixel position relative to container */
  px: MotionValue<number>;
  py: MotionValue<number>;
  onPointerEnter: (e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerLeave: (e: ReactPointerEvent) => void;
};

function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return fine;
}

function normalizePointer(
  ref: RefObject<HTMLElement | null>,
  clientX: number,
  clientY: number,
): { nx: number; ny: number; px: number; py: number } | null {
  const el = ref.current;
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  return {
    nx: Math.min(1, Math.max(0, px / rect.width)),
    ny: Math.min(1, Math.max(0, py / rect.height)),
    px,
    py,
  };
}

export function useBoundedPointer(
  ref: RefObject<HTMLElement | null>,
): BoundedPointerState {
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const interactive = finePointer && !reducedMotion;

  const [active, setActive] = useState(false);

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const springX = useSpring(x, springCursor);
  const springY = useSpring(y, springCursor);

  const update = (clientX: number, clientY: number) => {
    const point = normalizePointer(ref, clientX, clientY);
    if (!point) return;
    x.set(point.nx);
    y.set(point.ny);
    px.set(point.px);
    py.set(point.py);
  };

  const reset = () => {
    setActive(false);
    x.set(0.5);
    y.set(0.5);
  };

  const onPointerEnter = (e: ReactPointerEvent) => {
    if (!interactive) return;
    setActive(true);
    update(e.clientX, e.clientY);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!interactive) return;
    setActive(true);
    update(e.clientX, e.clientY);
  };

  const onPointerLeave = () => {
    if (!interactive) return;
    reset();
  };

  return {
    interactive,
    active,
    springX,
    springY,
    x,
    y,
    px,
    py,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
  };
}
