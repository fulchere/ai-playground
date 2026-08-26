"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { EASE_OUT, springSnappy } from "@/lib/motion";
import { UsageCounter } from "@/components/home/UsageCounter";

const heroStagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE_OUT },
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
            className="font-mono text-xs text-muted"
          >
            POST /api/v1/screenshot · MCP · REST
          </motion.p>
          <motion.h1
            variants={heroItem}
            className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]"
          >
            Utility APIs for screenshots, PDFs, and OG images
          </motion.h1>
          <motion.p variants={heroItem} className="mt-5 max-w-lg text-lg text-muted">
            One credit pool, one API key. Ship with REST or connect agents via MCP.
            250 free credits — no card required.
          </motion.p>
          <motion.div
            variants={heroItem}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              href="/signup"
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
            >
              Get API key
            </Link>
            <Link
              href="/docs"
              className="rounded-md border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent/60 hover:text-accent"
            >
              Read docs
            </Link>
          </motion.div>
          <UsageCounter />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.35, ease: EASE_OUT }}
          className="structural-panel overflow-hidden font-mono text-[13px] leading-relaxed"
        >
          <div className="border-b border-border px-4 py-2 text-xs text-muted">
            terminal
          </div>
          <pre className="overflow-x-auto p-4 text-muted">
            <code>
              <span className="text-accent">$</span> curl -X POST useforgekit.dev/api/v1/screenshot \{"\n"}
              {"  "}-H <span className="text-foreground">&quot;Authorization: Bearer fk_live_...&quot;</span> \{"\n"}
              {"  "}-d <span className="text-foreground">&apos;{"{"}&quot;url&quot;:&quot;https://example.com&quot;{"}"}&apos;</span>
              {"\n\n"}
              <span className="text-foreground">{`{"jobId":"job_abc","status":"pending"}`}</span>
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                className="text-accent"
              >
                ▌
              </motion.span>
            </code>
          </pre>
        </motion.div>
      </div>
    </section>
  );
}
