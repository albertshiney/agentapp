import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { listActiveToolkits } from "@/lib/composio";
import { INTEGRATIONS, type IntegrationCategory } from "@/lib/integrations";
import { IntegrationCard } from "@/components/onboarding/IntegrationCard";
import { ProgressRail } from "@/components/onboarding/ProgressRail";

const ORDER: IntegrationCategory[] = [
  "Email & Calendar",
  "Tasks & Projects",
  "Communication",
  "Docs & Storage",
  "Developer",
  "CRM & Data",
  "Content",
];

export default async function OnboardingPage() {
  const session = await auth();
  const userId = session!.user.id;
  const active = await listActiveToolkits(userId);

  const grouped = ORDER.map((cat) => ({
    cat,
    items: INTEGRATIONS.filter((i) => i.category === cat),
  }));

  return (
    <main className="grid h-dvh grid-cols-1 lg:grid-cols-[420px_1fr]">
      <aside className="hidden lg:flex flex-col justify-between border-r border-[var(--color-border)] p-10">
        <div>
          <div className="text-xs uppercase tracking-widest text-[var(--color-text-faint)]">Step 1 of 1</div>
          <h1 className="mt-3 text-balance text-3xl font-medium tracking-tight">Connect the tools you actually use.</h1>
          <p className="mt-3 text-[var(--color-text-dim)] text-pretty">
            Your assistant uses these to draft replies, pull your calendar, and move work forward. Connect as many — or as few — as you want.
          </p>
          <div className="mt-8">
            <ProgressRail connected={active.length} total={INTEGRATIONS.length} />
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-xs text-[var(--color-text-faint)] text-pretty">
            We never see your credentials. OAuth flows are handled by Composio. You can disconnect anytime in Settings.
          </p>
          <Link
            href="/chat"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:brightness-110"
          >
            {active.length === 0 ? "Skip for now" : "Continue to chat"} <ArrowRight className="size-4" />
          </Link>
        </div>
      </aside>

      <section className="overflow-y-auto px-6 py-8 lg:px-12 lg:py-12 scrollbar-thin">
        <div className="lg:hidden mb-6">
          <h1 className="text-2xl font-medium tracking-tight">Connect your tools</h1>
          <div className="mt-3">
            <ProgressRail connected={active.length} total={INTEGRATIONS.length} />
          </div>
        </div>

        <div className="space-y-10">
          {grouped.map(({ cat, items }) => (
            <div key={cat}>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-[var(--color-text-faint)]">{cat}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((i) => (
                  <IntegrationCard key={i.slug} integration={i} initialConnected={active.includes(i.toolkit)} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-end lg:hidden">
          <Link
            href="/chat"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:brightness-110"
          >
            Continue <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
