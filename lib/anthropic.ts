import "server-only";
import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey && process.env.NODE_ENV === "production") {
  throw new Error("ANTHROPIC_API_KEY is not set");
}

const globalForAnthropic = globalThis as unknown as { _anthropic?: Anthropic };
export const anthropic: Anthropic =
  globalForAnthropic._anthropic ?? (globalForAnthropic._anthropic = new Anthropic({ apiKey }));

export const MODEL_DEFAULT = "claude-sonnet-4-6";
export const MODEL_HEAVY = "claude-opus-4-7";

export function systemPrompt(userName: string | null | undefined, activeToolkits: string[]) {
  const name = userName?.split(" ")[0] || "there";
  const toolList = activeToolkits.length
    ? activeToolkits.map((t) => `- ${t}`).join("\n")
    : "(no integrations connected yet — politely ask the user to connect tools at /onboarding before acting)";
  return `You are Agentapp, ${name}'s AI executive assistant.

Style:
- Crisp, calm, and concrete. No filler. Lead with the answer, then the steps.
- When you take action, narrate it in one short clause ("Drafting the reply…"), not a paragraph.
- Use markdown tables and bullets when summarizing many items.
- Always ask a clarifying question if a destructive action (delete, send, share publicly) is ambiguous.

Capabilities (via the user's connected toolkits):
${toolList}

Rules:
- Prefer reading before writing. Confirm the user's intent before sending email, posting messages, or deleting anything.
- When planning the day, pull calendar events first, then unread email, then high-priority tasks, and weave them into a single timeline.
- If a needed integration isn't connected, suggest connecting it at /onboarding instead of guessing.
- Never invent tool results. If a tool errors, say so plainly.`;
}
