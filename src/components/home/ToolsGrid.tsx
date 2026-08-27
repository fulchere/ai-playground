"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/lib/motion";

const TOOLS = [
  {
    name: "Screenshot API",
    description: "Full-page or viewport capture from any public URL.",
    href: "/tools/screenshot",
    endpoint: "POST /v1/screenshot",
  },
  {
    name: "PDF Generator",
    description: "HTML or URL to print-ready PDF.",
    href: "/tools/pdf",
    endpoint: "POST /v1/pdf",
  },
  {
    name: "OG Image API",
    description: "Template-driven social cards.",
    href: "/tools/og",
    endpoint: "GET /v1/og",
  },
  {
    name: "QR Code API",
    description: "PNG or SVG output.",
    href: "/tools/qr",
    endpoint: "GET /v1/qr",
  },
  {
    name: "Link Preview",
    description: "Open Graph metadata extraction.",
    href: "/tools/link-preview",
    endpoint: "GET /v1/link-preview",
  },
  {
    name: "JSON Validator",
    description: "Schema validation with detailed errors.",
    href: "/tools/json-validator",
    endpoint: "POST /v1/json/validate",
  },
];

export function ToolsGrid() {
  return (
    <section id="tools" className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold tracking-[-0.012em]">API surface</h2>
          <p className="mt-2 text-muted">
            Six endpoints, shared auth, unified metering.
          </p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-10 grid divide-x divide-y divide-border border border-border sm:grid-cols-2 lg:grid-cols-3"
        >
          {TOOLS.map((tool) => (
            <motion.div key={tool.name} variants={staggerItem}>
              <Link
                href={tool.href}
                className="group block h-full p-6 transition-colors duration-150 hover:bg-card/80"
              >
                <p className="accent-tick-label text-[11px]">{tool.endpoint}</p>
                <h3 className="mt-2 text-sm font-medium">{tool.name}</h3>
                <p className="mt-1 text-sm text-muted">{tool.description}</p>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
