import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

export type EmphasisTone = "default" | "blue" | "yellow" | "orange";

export interface EmphasisProps {
  tone?: EmphasisTone;
  italic?: boolean;
  className?: string;
  children: ReactNode;
}

const toneClasses: Record<EmphasisTone, string> = {
  default: "text-[var(--color-foreground)]",
  blue: "text-[var(--color-primary)]",
  yellow: "text-[var(--color-secondary)]",
  orange: "text-[var(--color-accent)]",
};

export function Emphasis({
  tone = "default",
  italic = false,
  className,
  children,
}: EmphasisProps) {
  return (
    <strong
      className={cn(
        "type-emphasis",
        toneClasses[tone],
        italic && "italic",
        className
      )}
    >
      {children}
    </strong>
  );
}
