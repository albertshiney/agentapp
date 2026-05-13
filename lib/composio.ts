import "server-only";
import { Composio } from "@composio/core";
import { AnthropicProvider } from "@composio/anthropic";
import { INTEGRATIONS } from "./integrations";
import { db } from "./mongo";

const apiKey = process.env.COMPOSIO_API_KEY;
if (!apiKey && process.env.NODE_ENV === "production") {
  throw new Error("COMPOSIO_API_KEY is not set");
}

// Composio requires a version per toolkit. "latest" is recommended for LLM-consumed tools.
const toolkitVersions: Record<string, string> = Object.fromEntries(
  INTEGRATIONS.map((i) => [i.toolkit.toLowerCase(), "latest"]),
);

const globalForComposio = globalThis as unknown as { _composio?: Composio };
export const composio: Composio =
  globalForComposio._composio ??
  (globalForComposio._composio = new Composio({
    apiKey,
    provider: new AnthropicProvider(),
    toolkitVersions,
  } as never));

type AuthConfigDoc = { toolkit: string; authConfigId: string; createdAt: Date };

async function authConfigCol() {
  return (await db()).collection<AuthConfigDoc>("composioAuthConfigs");
}

/** Get the auth-config ID for a toolkit, creating a Composio-managed one on first use. */
export async function getOrCreateAuthConfigId(toolkit: string): Promise<string> {
  const col = await authConfigCol();
  const slug = toolkit.toUpperCase();
  const cached = await col.findOne({ toolkit: slug });
  if (cached) return cached.authConfigId;

  const anyComposio = composio as unknown as {
    authConfigs: {
      create: (
        toolkit: string,
        opts: { name: string; type: "use_composio_managed_auth" },
      ) => Promise<{ id: string }>;
    };
  };
  const created = await anyComposio.authConfigs.create(slug, {
    name: slug,
    type: "use_composio_managed_auth",
  });
  await col.insertOne({ toolkit: slug, authConfigId: created.id, createdAt: new Date() });
  return created.id;
}

/** Initiate an OAuth connection for a user + toolkit. Returns redirectUrl + connection id. */
export async function initiateConnection(
  userId: string,
  toolkit: string,
  callbackUrl: string,
): Promise<{ id: string; redirectUrl?: string; status: string }> {
  const authConfigId = await getOrCreateAuthConfigId(toolkit);
  const anyComposio = composio as unknown as {
    connectedAccounts: {
      link: (
        userId: string,
        authConfigId: string,
        opts: { callbackUrl?: string },
      ) => Promise<{ id: string; redirectUrl?: string; status: string }>;
    };
  };
  return anyComposio.connectedAccounts.link(userId, authConfigId, { callbackUrl });
}

export async function getConnection(id: string): Promise<{ status: string } | null> {
  try {
    const anyComposio = composio as unknown as {
      connectedAccounts: { get: (id: string) => Promise<{ status: string }> };
    };
    return await anyComposio.connectedAccounts.get(id);
  } catch {
    return null;
  }
}

/** Active toolkits for a given user (returns toolkit slugs uppercased, e.g. ["GMAIL"]). */
export async function listActiveToolkits(userId: string): Promise<string[]> {
  try {
    const anyComposio = composio as unknown as {
      connectedAccounts: {
        list: (args: { userIds: string[]; statuses?: string[] }) => Promise<{
          items: Array<{ toolkit?: { slug?: string } | string; status: string }>;
        }>;
      };
    };
    const res = await anyComposio.connectedAccounts.list({
      userIds: [userId],
      statuses: ["ACTIVE"],
    });
    const toolkits = new Set<string>();
    for (const c of res.items) {
      const slug = typeof c.toolkit === "string" ? c.toolkit : c.toolkit?.slug;
      if (slug) toolkits.add(slug.toUpperCase());
    }
    return Array.from(toolkits);
  } catch (err) {
    console.error("listActiveToolkits failed", err);
    return [];
  }
}
