"use client";
import { motion } from "framer-motion";
import { Check, Plug, Loader2 } from "lucide-react";
import { useState } from "react";
import type { Integration } from "@/lib/integrations";
import { cn } from "@/lib/cn";

type Status = "idle" | "connecting" | "connected" | "error";

export function IntegrationCard({
  integration,
  initialConnected,
}: {
  integration: Integration;
  initialConnected: boolean;
}) {
  const [status, setStatus] = useState<Status>(initialConnected ? "connected" : "idle");
  const connected = status === "connected";

  async function connect() {
    setStatus("connecting");
    try {
      const res = await fetch("/api/composio/connect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ toolkit: integration.toolkit }),
      });
      if (!res.ok) throw new Error("connect failed");
      const { redirectUrl, connectionId } = (await res.json()) as { redirectUrl?: string; connectionId: string };
      if (redirectUrl) window.open(redirectUrl, "_blank", "noopener,noreferrer");

      const start = Date.now();
      while (Date.now() - start < 5 * 60_000) {
        await new Promise((r) => setTimeout(r, 2500));
        const s = await fetch(`/api/composio/status?id=${connectionId}`).then((r) => r.json()) as { status: string };
        if (s.status === "ACTIVE") {
          setStatus("connected");
          return;
        }
        if (s.status === "FAILED" || s.status === "EXPIRED") {
          setStatus("error");
          return;
        }
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      className={cn(
        "group relative flex flex-col gap-3 rounded-2xl bg-[var(--color-surface)] p-4 transition-shadow",
        connected ? "ring-1 ring-emerald-500/40" : "hairline hover:hairline-strong",
      )}
    >
      <div className="flex items-start justify-between">
        <div
          className="flex size-10 items-center justify-center rounded-xl bg-white/5 hairline"
          style={{ boxShadow: `inset 0 0 0 1px ${integration.accent}22` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={integration.logo} alt="" className="size-6 rounded" />
        </div>
        {connected && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
            <Check className="size-3" /> Connected
          </motion.div>
        )}
      </div>
      <div className="space-y-1">
        <div className="text-sm font-medium">{integration.name}</div>
        <p className="text-xs text-[var(--color-text-dim)] text-pretty">{integration.blurb}</p>
      </div>

      <button
        onClick={connect}
        disabled={status === "connecting" || connected}
        className={cn(
          "mt-auto inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition",
          connected
            ? "bg-emerald-500/10 text-emerald-300 cursor-default"
            : status === "connecting"
              ? "bg-[var(--color-surface-2)] text-[var(--color-text-dim)]"
              : "bg-[var(--color-surface-2)] text-[var(--color-text)] hover:bg-[var(--color-accent)] hover:text-white",
        )}
      >
        {status === "connecting" ? (
          <>
            <Loader2 className="size-3 animate-spin" /> Waiting for OAuth…
          </>
        ) : connected ? (
          <>
            <Check className="size-3" /> Connected
          </>
        ) : (
          <>
            <Plug className="size-3" /> Connect
          </>
        )}
      </button>
    </motion.div>
  );
}
