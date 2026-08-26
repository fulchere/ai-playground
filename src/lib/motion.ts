/** Shared Motion configs — restrained, dev-tool appropriate. */

export const EASE_OUT = [0.25, 0.1, 0.25, 1] as const;

export const springSnappy = {
  type: "spring" as const,
  stiffness: 400,
  damping: 35,
};

export const springReveal = {
  type: "spring" as const,
  stiffness: 200,
  damping: 24,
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
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: springReveal,
  },
};

export const revealInView = {
  initial: { opacity: 0, y: 6 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" as const },
  transition: tweenFade,
};
