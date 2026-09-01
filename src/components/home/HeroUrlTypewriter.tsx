"use client";

import { useEffect, useState } from "react";
import type { CapturePhase } from "@/lib/hero-capture-phases";
import { phaseAtLeast } from "@/lib/hero-capture-phases";

const URL_TEXT = "example.com";
const SUFFIX = " · 1280×720";
const FULL_TEXT = `${URL_TEXT}${SUFFIX}`;
const CHAR_MS = 45;

type HeroUrlTypewriterProps = {
  phase: CapturePhase;
  reducedMotion: boolean | null;
};

export function HeroUrlTypewriter({
  phase,
  reducedMotion,
}: HeroUrlTypewriterProps) {
  const [visibleChars, setVisibleChars] = useState(
    reducedMotion ? FULL_TEXT.length : 0,
  );

  useEffect(() => {
    if (reducedMotion || phaseAtLeast(phase, "revealing")) {
      setVisibleChars(FULL_TEXT.length);
      return;
    }

    if (!phaseAtLeast(phase, "chromeIn")) {
      setVisibleChars(0);
      return;
    }

    if (visibleChars >= FULL_TEXT.length) return;

    const timer = window.setTimeout(() => {
      setVisibleChars((n) => Math.min(n + 1, FULL_TEXT.length));
    }, CHAR_MS);

    return () => window.clearTimeout(timer);
  }, [phase, reducedMotion, visibleChars]);

  const typing =
    !reducedMotion &&
    phaseAtLeast(phase, "chromeIn") &&
    !phaseAtLeast(phase, "revealing");

  const display = typing ? FULL_TEXT.slice(0, visibleChars) : FULL_TEXT;

  return (
    <>
      <span className="sr-only">{FULL_TEXT}</span>
      <span aria-hidden className="truncate">
        {display}
        {typing && visibleChars < FULL_TEXT.length ? (
          <span className="opacity-60">▌</span>
        ) : null}
      </span>
    </>
  );
}
