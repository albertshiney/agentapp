import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { initiateConnection } from "@/lib/composio";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { toolkit } = (await req.json()) as { toolkit?: string };
  if (!toolkit) return NextResponse.json({ error: "missing toolkit" }, { status: 400 });

  const callbackUrl = new URL(
    "/onboarding?connected=1",
    process.env.AUTH_URL ?? "http://localhost:3000",
  ).toString();

  try {
    const conn = await initiateConnection(session.user.id, toolkit, callbackUrl);
    return NextResponse.json({
      connectionId: conn.id,
      redirectUrl: conn.redirectUrl,
      status: conn.status,
    });
  } catch (err) {
    console.error("composio connect error", err);
    const message = err instanceof Error ? err.message : "failed to start connection";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
