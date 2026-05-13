import { ChatView } from "./ChatView";
import { auth } from "@/lib/auth";
import { listActiveToolkits } from "@/lib/composio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ChatPage() {
  const session = await auth();
  const userId = session!.user.id;
  const active = await listActiveToolkits(userId);
  return <ChatView name={session?.user?.name ?? null} initialToolkits={active} />;
}
