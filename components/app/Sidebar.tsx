"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, Settings, Plug, Sparkles, LogOut } from "lucide-react";
import { INTEGRATIONS } from "@/lib/integrations";
import { cn } from "@/lib/cn";

export function Sidebar({
  email,
  activeToolkits,
}: {
  email?: string | null;
  activeToolkits: string[];
}) {
  const path = usePathname();
  const nav = [
    { href: "/chat", label: "Chat", icon: MessageSquare },
    { href: "/settings/integrations", label: "Integrations", icon: Plug },
    { href: "/onboarding", label: "Setup", icon: Sparkles },
  ];

  return (
    <aside className="flex h-dvh w-[240px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)]/40 px-3 py-4 backdrop-blur">
      <Link href="/chat" className="flex items-center gap-2 px-2 py-2">
        <div className="size-7 rounded-lg bg-gradient-to-br from-[var(--color-accent)] to-[#7da7ff] grid place-items-center text-[11px] font-bold text-white">A</div>
        <div className="font-medium tracking-tight">Agentapp</div>
      </Link>

      <nav className="mt-4 space-y-0.5">
        {nav.map((n) => {
          const active = path?.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition",
                active
                  ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                  : "text-[var(--color-text-dim)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]",
              )}
            >
              <n.icon className="size-4" />
              {n.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 px-2">
        <div className="mb-2 text-[10px] font-medium uppercase tracking-wider text-[var(--color-text-faint)]">Tools</div>
        <div className="space-y-1 max-h-[40dvh] overflow-y-auto scrollbar-thin pr-1">
          {INTEGRATIONS.map((i) => {
            const on = activeToolkits.includes(i.toolkit);
            return (
              <div key={i.slug} className="flex items-center gap-2 rounded-md px-1.5 py-1 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.logo} alt="" className="size-4 rounded-[3px]" />
                <span className={cn("flex-1 truncate", on ? "text-[var(--color-text)]" : "text-[var(--color-text-faint)]")}>{i.name}</span>
                <span className={cn("size-1.5 rounded-full", on ? "bg-emerald-400" : "bg-[var(--color-border-strong)]")} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-auto flex items-center gap-2 rounded-lg p-2 hairline">
        <div className="size-7 rounded-full bg-[var(--color-surface-2)] grid place-items-center text-[11px]">
          {(email ?? "?").slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1 truncate text-xs text-[var(--color-text-dim)]">{email ?? "Guest"}</div>
        <Link href="/api/auth/signout" className="text-[var(--color-text-faint)] hover:text-[var(--color-text)]">
          <LogOut className="size-3.5" />
        </Link>
      </div>
    </aside>
  );
}
