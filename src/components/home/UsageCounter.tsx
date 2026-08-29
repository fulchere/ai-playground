"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "motion/react";

export function UsageCounter() {
  const [stats, setStats] = useState<{
    totalCalls: number;
    activeDevs30d: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/public/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => null);
  }, []);

  const spring = useSpring(0, { stiffness: 60, damping: 20 });
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    if (stats) spring.set(stats.totalCalls);
  }, [stats, spring]);

  if (!stats || stats.activeDevs30d < 5) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mt-6 flex flex-wrap gap-6 font-mono text-sm text-muted"
    >
      <p>
        <motion.span className="tabular-nums text-foreground">{display}</motion.span> API calls served
      </p>
      <p>
        <span className="tabular-nums text-foreground">{stats.activeDevs30d.toLocaleString()}</span>{" "}
        developers this month
      </p>
    </motion.div>
  );
}
