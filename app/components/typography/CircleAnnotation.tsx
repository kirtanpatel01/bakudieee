import type { ReactNode } from "react";
import { motion } from "motion/react";
import { createDrawVariants, editorialViewport } from "~/lib/motion";
import { cn } from "~/lib/utils";

export type CircleColor = "blue" | "yellow" | "orange" | "navy";

export interface CircleAnnotationProps {
  color?: CircleColor;
  delay?: number;
  immediate?: boolean;
  className?: string;
  children: ReactNode;
}

const strokeColors: Record<CircleColor, string> = {
  blue: "var(--color-primary)",
  yellow: "var(--color-secondary)",
  orange: "var(--color-accent)",
  navy: "var(--color-foreground)",
};

export function CircleAnnotation({
  color = "orange",
  delay = 0.24,
  immediate = false,
  className,
  children,
}: CircleAnnotationProps) {
  const stroke = strokeColors[color];
  const draw = createDrawVariants(delay, 0.9);

  const animationProps = immediate
    ? { initial: "hidden" as const, animate: "visible" as const }
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: editorialViewport,
      };

  return (
    <span
      className={cn(
        "relative inline-block whitespace-nowrap px-[0.2em] py-[0.04em]",
        className
      )}
    >
      <span className="relative z-[1]">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 76"
        preserveAspectRatio="none"
        fill="none"
        className="decoration-layer absolute inset-[-0.14em_-0.18em] h-[calc(100%+0.28em)] w-[calc(100%+0.36em)] overflow-visible"
      >
        <motion.path
          d="M158 20C140 6 92 3 52 9C16 14 2 28 6 44C10 62 46 72 95 70C144 68 175 53 173 35C171 21 153 13 128 11C106 9 82 11 66 15"
          stroke={stroke}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={draw}
          {...animationProps}
        />
      </svg>
    </span>
  );
}
