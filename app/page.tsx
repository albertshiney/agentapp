import Link from "next/link";
import { ArrowRight, Sparkles, Calendar, Mail, ListChecks } from "lucide-react";
import { INTEGRATIONS } from "@/lib/integrations";

export default function Landing() {
  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-accent-soft),transparent_70%)]" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-gradient-to-br from-[var(--color-accent)] to-[#7da7ff] grid place-items-center text-[11px] font-bold text-white">A</div>
          <div className="font-medium tracking-tight">Agentapp</div>
        </div>
        <nav className="flex items-center gap-2">
          <Link href="/signin" className="text-sm text-[var(--color-text-dim)] hover:text-[var(--color-text)] px-3 py-2">
            Sign in
          </Link>
          <Link
            href="/signin"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            Get started <ArrowRight className="size-3.5" />
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-3xl px-6 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-2)] px-2.5 py-1 text-[11px] text-[var(--color-text-dim)] hairline">
          <Sparkles className="size-3 text-[var(--color-accent)]" /> Powered by Claude 4 + Composio
        </div>
        <h1 className="mt-5 text-balance text-5xl font-medium tracking-tight sm:text-6xl">
          Your AI chief of staff,
          <br />
          <span className="text-[var(--color-text-dim)]">connected to everything you use.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-[var(--color-text-dim)]">
          Agentapp reads your calendar, triages your inbox, moves your tasks, and writes the follow-ups — across 20 tools you already pay for.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/signin"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:brightness-110"
          >
            Start free <ArrowRight className="size-4" />
          </Link>
          <Link
            href="#integrations"
            className="inline-flex h-11 items-center rounded-xl bg-[var(--color-surface)] px-5 text-sm font-medium hairline hover:hairline-strong"
          >
            See integrations
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-3 px-6 sm:grid-cols-3">
        {[
          { icon: Calendar, title: "Plan your day", body: "Pulls calendar + email + tasks into one timeline you can actually act on." },
          { icon: Mail, title: "Triage inbox", body: "Sorts noise from signal. Drafts replies in your voice for approval." },
          { icon: ListChecks, title: "Run the projects", body: "Updates ClickUp, Linear, and Notion as work moves — no copy-paste." },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl bg-[var(--color-surface)] p-5 hairline">
            <div className="mb-3 grid size-9 place-items-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <f.icon className="size-4" />
            </div>
            <div className="font-medium">{f.title}</div>
            <p className="mt-1 text-sm text-[var(--color-text-dim)] text-pretty">{f.body}</p>
          </div>
        ))}
      </section>

      <section id="integrations" className="mx-auto max-w-5xl px-6 py-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-[var(--color-text-faint)]">Integrations</div>
            <h2 className="mt-2 text-3xl font-medium tracking-tight">20 tools out of the box</h2>
          </div>
          <Link href="/signin" className="text-sm text-[var(--color-accent)] hover:underline">
            Connect yours →
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-10">
          {INTEGRATIONS.map((i) => (
            <div key={i.slug} title={i.name} className="aspect-square rounded-xl bg-[var(--color-surface)] p-3 hairline grid place-items-center transition hover:hairline-strong hover:-translate-y-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.logo} alt={i.name} className="size-7 rounded-md" />
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[var(--color-border)] py-8 text-center text-xs text-[var(--color-text-faint)]">
        © {new Date().getFullYear()} Agentapp · Built with Next.js, Claude, and Composio.
      </footer>
    </main>
  );
}
