import { cn } from "@/lib/cn";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "success" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-[var(--color-surface-2)] text-[var(--color-text-dim)] hairline",
    accent: "bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
    success: "bg-emerald-500/10 text-emerald-300",
    danger: "bg-red-500/10 text-red-300",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}
