"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/app/TopBar";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { MessageBubble, type ChatPart } from "@/components/chat/MessageBubble";
import Link from "next/link";
import { Plug, RefreshCw } from "lucide-react";
import { INTEGRATIONS } from "@/lib/integrations";
import { cn } from "@/lib/cn";

type Msg = { role: "user" | "assistant"; parts: ChatPart[] };

export function ChatView({
  name,
  initialToolkits,
}: {
  name: string | null;
  initialToolkits: string[];
}) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [active, setActive] = useState<string[]>(initialToolkits);
  const [refreshing, setRefreshing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, streaming]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const r = await fetch("/api/composio/status", { cache: "no-store" });
      if (r.ok) {
        const data = (await r.json()) as { toolkits: string[] };
        setActive(data.toolkits ?? []);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Re-check active integrations when window regains focus (covers OAuth-in-other-tab flow).
  useEffect(() => {
    function onFocus() {
      refresh();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  async function send(text: string) {
    const userMsg: Msg = { role: "user", parts: [{ type: "text", text }] };
    const assistantMsg: Msg = { role: "assistant", parts: [] };
    setMsgs((m) => [...m, userMsg, assistantMsg]);
    setStreaming(true);

    const wireMessages = [...msgs, userMsg].map((m) => ({
      role: m.role,
      content: m.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
    }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: wireMessages }),
      });
      if (!res.ok || !res.body) throw new Error("chat error");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const events = buf.split("\n\n");
        buf = events.pop() ?? "";
        for (const ev of events) {
          const line = ev.trim();
          if (!line.startsWith("data:")) continue;
          const json = JSON.parse(line.slice(5).trim()) as
            | { type: "text"; text: string }
            | { type: "tool_start"; name: string }
            | { type: "tool_end"; name: string; ms: number }
            | { type: "tool_error"; name: string; ms: number }
            | { type: "error"; message: string }
            | { type: "done" };
          setMsgs((m) => {
            const next = [...m];
            const last = next[next.length - 1];
            if (last.role !== "assistant") return next;
            const parts = [...last.parts];

            if (json.type === "text") {
              const lastPart = parts[parts.length - 1];
              if (lastPart?.type === "text") {
                parts[parts.length - 1] = { type: "text", text: lastPart.text + json.text };
              } else {
                parts.push({ type: "text", text: json.text });
              }
            } else if (json.type === "tool_start") {
              parts.push({ type: "tool", name: json.name, status: "running" });
            } else if (json.type === "tool_end" || json.type === "tool_error") {
              for (let i = parts.length - 1; i >= 0; i--) {
                const p = parts[i];
                if (p.type === "tool" && p.name === json.name && p.status === "running") {
                  parts[i] = {
                    type: "tool",
                    name: json.name,
                    status: json.type === "tool_end" ? "done" : "error",
                    ms: json.ms,
                  };
                  break;
                }
              }
            } else if (json.type === "error") {
              parts.push({ type: "text", text: `\n\n_Error: ${json.message}_` });
            }
            next[next.length - 1] = { role: "assistant", parts };
            return next;
          });
        }
      }
    } catch (err) {
      setMsgs((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last?.role === "assistant") {
          last.parts.push({ type: "text", text: `_Error: ${(err as Error).message}_` });
        }
        return next;
      });
    } finally {
      setStreaming(false);
    }
  }

  const greeting = name?.split(" ")[0] ?? "there";
  const activeIntegrations = INTEGRATIONS.filter((i) => active.includes(i.toolkit));

  return (
    <div className="flex h-dvh flex-col">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg)]/80 px-6 py-3 backdrop-blur">
        <div>
          <div className="text-sm font-medium">Chat</div>
          <div className="text-xs text-[var(--color-text-faint)]">
            {active.length ? `${active.length} tools connected` : "No tools connected yet"}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center -space-x-1.5">
            {activeIntegrations.slice(0, 8).map((i) => (
              <div
                key={i.slug}
                title={i.name}
                className="size-6 grid place-items-center rounded-full bg-[var(--color-surface)] hairline"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.logo} alt={i.name} className="size-3.5 rounded-sm" />
              </div>
            ))}
            {activeIntegrations.length > 8 && (
              <div className="size-6 grid place-items-center rounded-full bg-[var(--color-surface-2)] text-[10px] font-mono text-[var(--color-text-dim)] hairline">
                +{activeIntegrations.length - 8}
              </div>
            )}
          </div>
          <button
            onClick={refresh}
            disabled={refreshing}
            title="Re-check connected tools"
            className="grid size-8 place-items-center rounded-lg bg-[var(--color-surface)] hairline hover:hairline-strong text-[var(--color-text-dim)] hover:text-[var(--color-text)] transition disabled:opacity-50"
          >
            <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto w-full max-w-3xl px-6 py-8">
          {msgs.length === 0 ? (
            <div className="mt-20 text-center">
              <div className="mx-auto size-12 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[#7da7ff] grid place-items-center text-lg font-bold text-white">
                A
              </div>
              <h1 className="mt-6 text-balance text-3xl font-medium tracking-tight">
                Good to see you, {greeting}.
              </h1>
              <p className="mt-2 text-[var(--color-text-dim)]">What should we knock out today?</p>

              {active.length === 0 && (
                <Link
                  href="/onboarding"
                  className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-soft)] px-3 py-1.5 text-xs text-[var(--color-accent)] hover:brightness-110"
                >
                  <Plug className="size-3" /> Connect a tool to get started
                </Link>
              )}

              <div className="mt-10 grid gap-2 sm:grid-cols-2 text-left">
                {[
                  "Plan my day from calendar + inbox.",
                  "What's overdue in ClickUp?",
                  "Summarize my last 10 Slack DMs.",
                  "Draft a reply to my most recent investor email.",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-xl bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-dim)] hairline hover:hairline-strong hover:text-[var(--color-text)] transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-border)]/40">
              {msgs.map((m, i) => (
                <MessageBubble key={i} role={m.role} parts={m.parts} />
              ))}
              {streaming && msgs[msgs.length - 1]?.role === "assistant" && msgs[msgs.length - 1].parts.length === 0 && (
                <div className="py-5 flex items-center gap-2 text-xs text-[var(--color-text-faint)]">
                  <div className="size-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
                  Thinking…
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)]/80 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-6 py-4">
          <ChatComposer onSend={send} disabled={streaming} />
        </div>
      </div>
    </div>
  );
}
