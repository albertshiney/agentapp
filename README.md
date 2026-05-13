# Agentapp — AI Executive Assistant

A Next.js app that pairs you with a Claude-powered executive assistant connected to your real tools (Gmail, Calendar, ClickUp, YouTube, Notion, Slack and more) through Composio.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- NextAuth v5 + MongoDB adapter
- Resend (magic-link email)
- Anthropic Claude (sonnet-4-6 / opus-4-7)
- Composio (20 toolkits, server-side)
- Vercel deploy

## Setup

```bash
pnpm install            # or npm install / yarn
cp .env.example .env.local
# fill in MONGODB_URI, AUTH_SECRET, RESEND_API_KEY, ANTHROPIC_API_KEY, COMPOSIO_API_KEY
pnpm dev
```

Open http://localhost:3000.

## Flow

1. Sign in via magic link.
2. `/onboarding` — connect the integrations you use.
3. `/chat` — ask the assistant to plan your day, triage email, etc.
