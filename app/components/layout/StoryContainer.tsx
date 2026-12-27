import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

export interface StoryContainerProps {
  children: ReactNode;
  className?: string;
  align?: "left" | "center";
}

/**
 * Focused reading & typographic composition container.
 * Retains the exact same editorial proportions across phone, tablet, and desktop.
 */
export function StoryContainer({
  children,
  className,
  align = "left",
}: StoryContainerProps) {
  return (
    <div
      className={cn(
        "flex w-full flex-1 flex-col justify-center gap-7 sm:gap-9 md:gap-11",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
    >
      {children}
    </div>
  );
}
