import { TopBar } from "@/components/app/TopBar";
import { auth } from "@/lib/auth";
import { listActiveToolkits } from "@/lib/composio";
import { INTEGRATIONS } from "@/lib/integrations";
import { IntegrationCard } from "@/components/onboarding/IntegrationCard";

export default async function IntegrationsSettings() {
  const session = await auth();
  const active = await listActiveToolkits(session!.user.id);

  return (
    <div className="flex h-dvh flex-col">
      <TopBar title="Integrations" subtitle={`${active.length} of ${INTEGRATIONS.length} connected`} />
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto max-w-5xl px-6 py-8">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {INTEGRATIONS.map((i) => (
              <IntegrationCard key={i.slug} integration={i} initialConnected={active.includes(i.toolkit)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
