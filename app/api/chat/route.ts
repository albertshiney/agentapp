import { auth } from "@/lib/auth";
import { anthropic, MODEL_DEFAULT, systemPrompt } from "@/lib/anthropic";
import { composio, listActiveToolkits } from "@/lib/composio";

export const runtime = "nodejs";
export const maxDuration = 60;

type ClientMessage = { role: "user" | "assistant"; content: string };

function sse(data: object) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return new Response("unauthorized", { status: 401 });

  const { messages } = (await req.json()) as { messages: ClientMessage[] };
  const userId = session.user.id;
  const userName = session.user.name ?? null;

  const activeToolkits = await listActiveToolkits(userId);
  console.log("[chat] active toolkits for", userId, "=", activeToolkits);

  // Fetch tools per-toolkit so one bad slug doesn't drop the others.
  const tools: unknown[] = [];
  const anyComposio = composio as unknown as {
    tools: { get: (userId: string, opts: { toolkits: string[] }) => Promise<unknown[]> };
  };
  for (const toolkit of activeToolkits) {
    try {
      const t = await anyComposio.tools.get(userId, { toolkits: [toolkit] });
      console.log(`[chat] tools.get(${toolkit}) → ${Array.isArray(t) ? t.length : 0} tools`);
      if (Array.isArray(t)) tools.push(...t);
    } catch (err) {
      console.error(`[chat] tools.get(${toolkit}) failed:`, err);
    }
  }
  console.log(`[chat] total tools loaded: ${tools.length}`);

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (e: object) => controller.enqueue(enc.encode(sse(e)));

      const convo: Array<{ role: "user" | "assistant"; content: unknown }> = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      try {
        for (let step = 0; step < 6; step++) {
          const res = await anthropic.messages.create({
            model: MODEL_DEFAULT,
            max_tokens: 2048,
            system: [
              { type: "text", text: systemPrompt(userName, activeToolkits), cache_control: { type: "ephemeral" } },
            ] as never,
            tools: (tools as never) ?? undefined,
            // @ts-expect-error SDK type for messages accepts arbitrary content blocks
            messages: convo,
          });

          let assistantText = "";
          const toolUses: Array<{ id: string; name: string; input: unknown }> = [];

          for (const block of res.content) {
            if (block.type === "text") {
              assistantText += block.text;
              send({ type: "text", text: block.text });
            } else if (block.type === "tool_use") {
              toolUses.push({ id: block.id, name: block.name, input: block.input });
              send({ type: "tool_start", name: block.name });
            }
          }

          convo.push({ role: "assistant", content: res.content });

          if (res.stop_reason !== "tool_use" || toolUses.length === 0) {
            send({ type: "done" });
            break;
          }

          const toolResults = [] as Array<{ type: "tool_result"; tool_use_id: string; content: string; is_error?: boolean }>;
          for (const tu of toolUses) {
            const started = Date.now();
            try {
              const anyComposio = composio as unknown as {
                tools: {
                  execute: (
                    name: string,
                    args: { userId: string; arguments: unknown; dangerouslySkipVersionCheck?: boolean },
                  ) => Promise<unknown>;
                };
              };
              const result = await anyComposio.tools.execute(tu.name, {
                userId,
                arguments: tu.input,
                // toolkitVersions is set to "latest" globally; SDK requires this flag to allow it.
                dangerouslySkipVersionCheck: true,
              });
              const ms = Date.now() - started;
              send({ type: "tool_end", name: tu.name, ms });
              toolResults.push({
                type: "tool_result",
                tool_use_id: tu.id,
                content: typeof result === "string" ? result : JSON.stringify(result).slice(0, 16_000),
              });
            } catch (err) {
              const ms = Date.now() - started;
              send({ type: "tool_error", name: tu.name, ms });
              toolResults.push({
                type: "tool_result",
                tool_use_id: tu.id,
                content: `Error: ${(err as Error).message}`,
                is_error: true,
              });
            }
          }
          convo.push({ role: "user", content: toolResults });
        }
      } catch (err) {
        console.error("chat error", err);
        send({ type: "error", message: (err as Error).message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}
