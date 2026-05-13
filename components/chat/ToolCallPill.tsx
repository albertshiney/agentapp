"use client";
import { motion } from "framer-motion";
import { Wrench, Check, Loader2 } from "lucide-react";
import { getIntegration } from "@/lib/integrations";

export function ToolCallPill({
  name,
  status,
  ms,
}: {
  name: string;
  status: "running" | "done" | "error";
  ms?: number;
}) {
  const toolkit = name.split("_")[0];
  const integ = getIntegration(toolkit);
  const label = name
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase());

  return (
    <motion.span
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-2)] px-2.5 py-1 font-mono text-[11px] text-[var(--color-text-dim)] hairline"
    >
      {integ ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={integ.logo} alt="" className="size-3 rounded-[2px]" />
      ) : (
        <Wrench className="size-3" />
      )}
      <span className="text-[var(--color-text)]">{label}</span>
      {status === "running" && <Loader2 className="size-3 animate-spin text-[var(--color-accent)]" />}
      {status === "done" && (
        <>
          <Check className="size-3 text-emerald-400" />
          {typeof ms === "number" && <span className="text-[var(--color-text-faint)]">· {(ms / 1000).toFixed(1)}s</span>}
        </>
      )}
      {status === "error" && <span className="text-red-300">· failed</span>}
    </motion.span>
  );
}
