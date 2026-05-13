import { signIn } from "@/lib/auth";
import { Mail } from "lucide-react";

export default async function SignInPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const sp = (await searchParams) ?? {};
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm rounded-2xl bg-[var(--color-surface)] p-7 hairline">
        <div className="mb-6">
          <div className="size-9 rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[#7da7ff] grid place-items-center text-sm font-bold text-white">A</div>
          <h1 className="mt-4 text-xl font-medium tracking-tight">Sign in to Agentapp</h1>
          <p className="mt-1 text-sm text-[var(--color-text-dim)]">Use a magic link or Google.</p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await signIn("resend", { email: formData.get("email") as string, redirectTo: "/onboarding" });
          }}
          className="space-y-2"
        >
          <input
            name="email"
            type="email"
            required
            placeholder="you@work.com"
            className="h-11 w-full rounded-lg bg-[var(--color-surface-2)] px-3.5 text-sm placeholder:text-[var(--color-text-faint)] hairline outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
          />
          <button className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] text-sm font-medium text-white transition hover:brightness-110">
            <Mail className="size-4" /> Send magic link
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-[11px] text-[var(--color-text-faint)]">
          <div className="h-px flex-1 bg-[var(--color-border)]" /> or <div className="h-px flex-1 bg-[var(--color-border)]" />
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/onboarding" });
          }}
        >
          <button className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-surface-2)] text-sm font-medium hairline hover:hairline-strong">
            Continue with Google
          </button>
        </form>

        {sp.error && <p className="mt-4 text-xs text-red-300">Sign-in error: {sp.error}</p>}
      </div>
    </main>
  );
}
