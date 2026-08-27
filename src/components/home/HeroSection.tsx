"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { UsageCounter } from "@/components/home/UsageCounter";
import { HeroLiveCapture } from "@/components/home/HeroLiveCapture";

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

export function HeroSection() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
        <motion.div
          variants={heroStagger}
          initial="hidden"
          animate="show"
          className="text-left"
        >
          <motion.p
            variants={heroItem}
            className="flex items-center gap-2 font-mono text-xs text-muted"
          >
            <span className="accent-dot-round" aria-hidden />
            POST /api/v1/screenshot · MCP · REST
          </motion.p>
          <motion.h1
            variants={heroItem}
            className="mt-4 text-4xl font-semibold tracking-[-0.02em] sm:text-5xl lg:text-[2.75rem] lg:leading-[1.1]"
          >
            Utility APIs for screenshots, PDFs, and OG images
          </motion.h1>
          <motion.p
            variants={heroItem}
            className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted"
          >
            One credit pool, one API key. Ship with REST or connect agents via MCP.
            250 free credits — no card required.{" "}
            <Link href="/docs" className="text-foreground underline-offset-4 hover:underline">
              Read the docs
            </Link>
          </motion.p>
          <motion.div variants={heroItem} className="mt-8">
            <Link href="/signup" className="btn-primary pressable inline-flex rounded-md px-5 py-2.5 text-sm font-medium">
              Get API key
            </Link>
          </motion.div>
          <UsageCounter />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, transform: "translateY(8px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ delay: 0.2, duration: 0.25, ease: EASE_OUT }}
        >
          <HeroLiveCapture />
        </motion.div>
      </div>
    </section>
  );
}
