/** Shared Motion configs (restrained, dev-tool appropriate). */

/** Strong ease-out (matches --ease-out in globals.css) */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const springSnappy = {
  type: "spring" as const,
  duration: 0.4,
  bounce: 0,
};

export const springReveal = {
  type: "spring" as const,
  duration: 0.35,
  bounce: 0,
};

/** Cursor tracking — responsive but not bouncy */
export const springCursor = {
  stiffness: 100,
  damping: 20,
  mass: 0.5,
};

export const tweenFade = {
  type: "tween" as const,
  duration: 0.25,
  ease: EASE_OUT,
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.08 },
  },
};

export const staggerItem = {
  hidden: { opacity: 0, transform: "translateY(6px)" },
  show: {
    opacity: 1,
    transform: "translateY(0px)",
    transition: { duration: 0.25, ease: EASE_OUT },
  },
};

export const revealInView = {
  initial: { opacity: 0, transform: "translateY(6px)" },
  whileInView: { opacity: 1, transform: "translateY(0px)" },
  viewport: { once: true, margin: "-80px" as const },
  transition: tweenFade,
};

/** Popover / dropdown enter (origin-aware, no y shorthand) */
export const popoverEnter = {
  initial: { opacity: 0, transform: "scale(0.97)" },
  animate: { opacity: 1, transform: "scale(1)" },
  exit: { opacity: 0, transform: "scale(0.97)" },
  transition: { duration: 0.18, ease: EASE_OUT },
};
