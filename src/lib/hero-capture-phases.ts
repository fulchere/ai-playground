/** Capture ritual phase state machine for the hero browser mockup. */

export const CAPTURE_PHASES = [
  "idle",
  "chromeIn",
  "wireframeIn",
  "scanning",
  "revealing",
  "complete",
] as const;

export type CapturePhase = (typeof CAPTURE_PHASES)[number];

const PHASE_INDEX: Record<CapturePhase, number> = {
  idle: 0,
  chromeIn: 1,
  wireframeIn: 2,
  scanning: 3,
  revealing: 4,
  complete: 5,
};

export function phaseAtLeast(
  phase: CapturePhase,
  target: CapturePhase,
): boolean {
  return PHASE_INDEX[phase] >= PHASE_INDEX[target];
}

export function phaseBefore(
  phase: CapturePhase,
  target: CapturePhase,
): boolean {
  return PHASE_INDEX[phase] < PHASE_INDEX[target];
}

/** ms from mount → chromeIn */
export const CHROME_IN_MS = 0;
/** ms from mount → wireframeIn */
export const WIREFRAME_IN_MS = 200;
/** ms from mount → scanning (matches screenshot fetch delay) */
export const SCANNING_MS = 800;
/** ms for live reveal snap before → complete */
export const REVEAL_SNAP_MS = 500;
