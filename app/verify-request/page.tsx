import Link from "next/link";
import { Mail } from "lucide-react";

export default function VerifyRequestPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm rounded-2xl bg-[var(--color-surface)] p-7 hairline text-center">
        <div className="mx-auto grid size-11 place-items-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
          <Mail className="size-5" />
        </div>
        <h1 className="mt-5 text-xl font-medium tracking-tight">Check your email</h1>
        <p className="mt-2 text-sm text-[var(--color-text-dim)] text-pretty">
          A magic sign-in link is on its way. Click it from the same device to continue.
        </p>
        <Link
          href="/signin"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--color-surface-2)] px-4 text-sm hairline hover:hairline-strong"
        >
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
