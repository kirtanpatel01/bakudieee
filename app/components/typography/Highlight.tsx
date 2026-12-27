import type { ReactNode } from "react";
import { motion } from "motion/react";
import { createHighlightVariants, editorialViewport } from "~/lib/motion";
import { cn } from "~/lib/utils";

export type HighlightColor = "blue" | "yellow" | "orange";

export interface HighlightProps {
  color?: HighlightColor;
  /** Alternate organic slant for visual variety when used multiple times. */
  tilt?: "left" | "right";
  delay?: number;
  animate?: boolean;
  immediate?: boolean;
  className?: string;
  children: ReactNode;
}

const colorStyles: Record<HighlightColor, { text: string; bg: string }> = {
  blue: {
    text: "text-[var(--color-on-primary)]",
    bg: "bg-[var(--color-primary)]",
  },
  yellow: {
    text: "text-[var(--color-on-secondary)]",
    bg: "bg-[var(--color-secondary)]",
  },
  orange: {
    text: "text-[var(--color-on-accent)]",
    bg: "bg-[var(--color-accent)]",
  },
};

export function Highlight({
  color = "yellow",
  tilt = "left",
  delay = 0.14,
  animate = true,
  immediate = false,
  className,
  children,
}: HighlightProps) {
  const palette = colorStyles[color];
  const variants = createHighlightVariants(delay);

  return (
    <span className={cn("highlight-mark", palette.text, className)}>
      {animate ? (
        <motion.span
          aria-hidden="true"
          className={cn(
            "highlight-mark-bg",
            tilt === "right" && "highlight-mark-bg--alt",
            palette.bg
          )}
          variants={variants}
          initial="hidden"
          {...(immediate
            ? { animate: "visible" }
            : { whileInView: "visible", viewport: editorialViewport })}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "highlight-mark-bg",
            tilt === "right" && "highlight-mark-bg--alt",
            palette.bg
          )}
        />
      )}
      <span className="relative z-[1]">{children}</span>
    </span>
  );
}
