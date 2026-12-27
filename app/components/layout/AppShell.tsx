import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

export interface AppShellProps {
  children: ReactNode;
  className?: string;
}

/**
 * Full-height mobile-first application shell with safe-area inset handling
 * and warm editorial cream canvas. No outer card borders or clutter.
 */
export function AppShell({ children, className }: AppShellProps) {
  return (
    <div
      className={cn(
        "editorial-surface relative flex min-h-[100dvh] w-full flex-col overflow-x-clip bg-[var(--color-background)] text-[var(--color-foreground)]",
        "pt-[calc(var(--safe-top)+var(--space-page-y))]",
        "pr-[calc(var(--safe-right)+var(--space-page-x))]",
        "pb-[calc(var(--safe-bottom)+var(--space-page-y))]",
        "pl-[calc(var(--safe-left)+var(--space-page-x))]",
        className
      )}
    >
      <main className="mx-auto flex w-full max-w-[var(--space-story-max)] flex-1 flex-col">
        {children}
      </main>
    </div>
  );
}
