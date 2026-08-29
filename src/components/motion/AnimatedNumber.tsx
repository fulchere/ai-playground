"use client";

import { useEffect } from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

const SPRING = { stiffness: 60, damping: 20 } as const;

type AnimatedNumberProps = {
  value: number | null;
  format?: (n: number) => string;
  pending?: boolean;
  className?: string;
};

export function AnimatedNumber({
  value,
  format = (n) => n.toLocaleString(),
  pending = false,
  className,
}: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion();
  const isPending = pending || value === null;
  const spring = useSpring(0, SPRING);
  const display = useTransform(spring, (v) => format(Math.round(v)));

  useEffect(() => {
    if (reduceMotion) return;
    if (value === null) {
      spring.set(0);
      return;
    }
    spring.set(value);
  }, [value, spring, reduceMotion]);

  if (reduceMotion) {
    return (
      <span className={className}>
        {isPending ? format(0) : format(value)}
      </span>
    );
  }

  return (
    <motion.span
      className={className}
      animate={isPending ? { opacity: [0.45, 0.7] } : { opacity: 1 }}
      transition={
        isPending
          ? { duration: 1.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
          : { duration: 0.2 }
      }
    >
      <motion.span>{display}</motion.span>
    </motion.span>
  );
}

type AnimatedTextProps = {
  value: string | null;
  pending?: boolean;
  placeholder?: string;
  className?: string;
};

export function AnimatedText({
  value,
  pending = false,
  placeholder = "-",
  className,
}: AnimatedTextProps) {
  const reduceMotion = useReducedMotion();
  const isPending = pending || value === null;
  const text = isPending ? placeholder : value;

  if (reduceMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      className={className}
      animate={isPending ? { opacity: [0.45, 0.7] } : { opacity: 1 }}
      transition={
        isPending
          ? { duration: 1.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
          : { duration: 0.2 }
      }
    >
      {text}
    </motion.span>
  );
}
