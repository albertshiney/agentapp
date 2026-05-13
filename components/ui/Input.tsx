"use client";
import * as React from "react";
import { cn } from "@/lib/cn";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-lg bg-[var(--color-surface-2)] px-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] hairline outline-none transition focus:hairline-strong focus:ring-2 focus:ring-[var(--color-accent)]/40",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
