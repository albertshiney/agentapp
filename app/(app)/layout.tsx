import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listActiveToolkits } from "@/lib/composio";
import { Sidebar } from "@/components/app/Sidebar";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  const active = await listActiveToolkits(session.user.id);

  return (
    <div className="flex min-h-dvh">
      <Sidebar email={session.user.email} activeToolkits={active} />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
