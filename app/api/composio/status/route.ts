import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getConnection, listActiveToolkits } from "@/lib/composio";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    const c = await getConnection(id);
    return NextResponse.json({ status: c?.status ?? "FAILED" });
  }

  const toolkits = await listActiveToolkits(session.user.id);
  return NextResponse.json({ toolkits });
}
