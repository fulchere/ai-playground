"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { MCP_INSTALL_SHARED } from "@/lib/discovery/mcp-install.shared";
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

export function HeroSection({ cursorDeeplink }: { cursorDeeplink: string }) {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
        <motion.div
          variants={heroStagger}
          initial="hidden"
          animate="show"
          className="text-left"
        >
          <motion.h1
            variants={heroItem}
            className="mt-4 text-4xl font-semibold tracking-[-0.02em] sm:text-5xl lg:text-[2.75rem] lg:leading-[1.1]"
          >
            Give agents screenshots, PDFs, and OG images — one MCP server
          </motion.h1>
          <motion.p
            variants={heroItem}
            className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted"
          >
            Remote MCP for Cursor and Claude Code. REST when you need it. Pay per call
            with x402 USDC on Base or use an API key — 250 free credits, no card required.{" "}
            <Link href="/docs" className="text-foreground underline-offset-4 hover:underline">
              Read the docs
            </Link>
          </motion.p>
          <motion.div variants={heroItem} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={cursorDeeplink}
              className="btn-primary pressable inline-flex rounded-md px-5 py-2.5 text-sm font-medium"
            >
              Add to Cursor
            </a>
            <Link
              href="/signup"
              className="pressable inline-flex rounded-md border border-border px-5 py-2.5 text-sm font-medium"
            >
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
