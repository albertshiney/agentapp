"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ToolCallPill } from "./ToolCallPill";

export type ChatPart =
  | { type: "text"; text: string }
  | { type: "tool"; name: string; status: "running" | "done" | "error"; ms?: number };

export function MessageBubble({
  role,
  parts,
}: {
  role: "user" | "assistant";
  parts: ChatPart[];
}) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("group flex w-full gap-4 py-5", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && (
        <div className="mt-1 size-7 shrink-0 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[#7da7ff] grid place-items-center text-[10px] font-bold text-white">
          A
        </div>
      )}
      <div
        className={cn(
          "max-w-[78%] space-y-2 text-[15px] leading-relaxed text-pretty",
          isUser && "rounded-2xl rounded-br-md bg-[var(--color-surface-2)] px-4 py-2.5 hairline",
        )}
      >
        {parts.map((p, i) =>
          p.type === "text" ? (
            <p key={i} className="whitespace-pre-wrap">
              {p.text}
            </p>
          ) : (
            <ToolCallPill key={i} name={p.name} status={p.status} ms={p.ms} />
          ),
        )}
      </div>
    </motion.div>
  );
}
