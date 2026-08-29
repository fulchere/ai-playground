"use client";

import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { UsageCounterLazy } from "@/components/home/UsageCounterLazy";
import { HeroLiveCaptureLazy } from "@/components/home/HeroLiveCaptureLazy";

const heroStagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const heroItem = {
  hidden: { opacity: 0, transform: "translateY(6px)" },
  show: {
    opacity: 1,
    transform: "translateY(0px)",
    transition: { duration: 0.25, ease: EASE_OUT },
  },
};

export function HeroSection({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
        <motion.div
          variants={heroStagger}
          initial="hidden"
          animate="show"
          className="text-left"
        >
          <motion.div variants={heroItem}>{children}</motion.div>
          <motion.div variants={heroItem}>
            <UsageCounterLazy />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, transform: "translateY(8px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ delay: 0.2, duration: 0.25, ease: EASE_OUT }}
        >
          <HeroLiveCaptureLazy />
        </motion.div>
      </div>
    </section>
  );
}
