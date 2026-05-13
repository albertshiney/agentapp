"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Command, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

const SUGGESTIONS = [
  { slash: "/plan-day", label: "Plan my day" },
  { slash: "/inbox", label: "Triage my inbox" },
  { slash: "/standup", label: "Draft my standup" },
  { slash: "/follow-ups", label: "What am I owing people?" },
];

export function ChatComposer({
  onSend,
  disabled,
}: {
  onSend: (text: string) => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");
  const [showHints, setShowHints] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = "auto";
      ref.current.style.height = Math.min(ref.current.scrollHeight, 200) + "px";
    }
  }, [value]);

  function submit() {
    const v = value.trim();
    if (!v || disabled) return;
    onSend(v);
    setValue("");
  }

  return (
    <div className="relative">
      {showHints && value.startsWith("/") && (
        <div className="absolute bottom-full mb-2 w-full overflow-hidden rounded-xl bg-[var(--color-surface)] p-1 hairline-strong shadow-2xl">
          {SUGGESTIONS.filter((s) => s.slash.startsWith(value)).map((s) => (
            <button
              key={s.slash}
              onClick={() => {
                setValue(s.label);
                setShowHints(false);
                ref.current?.focus();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--color-surface-2)]"
            >
              <Sparkles className="size-3.5 text-[var(--color-accent)]" />
              <span className="font-mono text-[12px] text-[var(--color-text-dim)]">{s.slash}</span>
              <span className="text-[var(--color-text)]">{s.label}</span>
            </button>
          ))}
        </div>
      )}
      <div
        className={cn(
          "flex items-end gap-2 rounded-2xl bg-[var(--color-surface)] p-2.5 hairline transition",
          "focus-within:hairline-strong focus-within:shadow-[0_0_0_4px_var(--color-accent-soft)]",
        )}
      >
        <textarea
          ref={ref}
          rows={1}
          value={value}
          placeholder="Ask your assistant — try /plan-day"
          onChange={(e) => {
            setValue(e.target.value);
            setShowHints(e.target.value.startsWith("/"));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          className="flex-1 resize-none bg-transparent px-2 py-2 text-[15px] text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] outline-none"
        />
        <button
          onClick={submit}
          disabled={!value.trim() || disabled}
          className="grid size-9 place-items-center rounded-xl bg-[var(--color-accent)] text-white transition disabled:opacity-30 disabled:cursor-not-allowed hover:brightness-110"
          aria-label="Send"
        >
          <ArrowUp className="size-4" />
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-[var(--color-text-faint)]">
        <div className="flex items-center gap-3">
          {SUGGESTIONS.map((s) => (
            <button key={s.slash} onClick={() => setValue(s.label)} className="hover:text-[var(--color-text-dim)] transition">
              {s.label}
            </button>
          ))}
        </div>
        <div className="hidden sm:flex items-center gap-1 font-mono">
          <Command className="size-3" /> + Enter to send
        </div>
      </div>
    </div>
  );
}
