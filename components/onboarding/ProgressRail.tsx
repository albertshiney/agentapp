"use client";
import { motion } from "framer-motion";

export function ProgressRail({ connected, total }: { connected: number; total: number }) {
  const pct = total ? Math.round((connected / total) * 100) : 0;
  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-2">
        <motion.span
          key={connected}
          initial={{ y: 6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="font-mono text-3xl tabular-nums"
        >
          {String(connected).padStart(2, "0")}
        </motion.span>
        <span className="text-sm text-[var(--color-text-faint)]">/ {total} connected</span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          className="h-full bg-[var(--color-accent)]"
        />
      </div>
    </div>
  );
}
