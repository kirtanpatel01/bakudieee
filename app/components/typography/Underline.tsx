import type { ReactNode } from "react";
import { motion } from "motion/react";
import { createDrawVariants, editorialViewport } from "~/lib/motion";
import { cn } from "~/lib/utils";

export type UnderlineVariant = "wavy" | "double" | "single";
export type UnderlineColor = "blue" | "yellow" | "orange" | "navy";

export interface UnderlineProps {
  variant?: UnderlineVariant;
  color?: UnderlineColor;
  delay?: number;
  immediate?: boolean;
  className?: string;
  children: ReactNode;
}

const strokeColors: Record<UnderlineColor, string> = {
  blue: "var(--color-primary)",
  yellow: "var(--color-secondary)",
  orange: "var(--color-accent)",
  navy: "var(--color-foreground)",
};

export function Underline({
  variant = "wavy",
  color = "blue",
  delay = 0.18,
  immediate = false,
  className,
  children,
}: UnderlineProps) {
  const stroke = strokeColors[color];
  const primaryDraw = createDrawVariants(delay, 0.72);
  const secondaryDraw = createDrawVariants(delay + 0.14, 0.58);

  const animationProps = immediate
    ? { initial: "hidden" as const, animate: "visible" as const }
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: editorialViewport,
      };

  return (
    <span className={cn("relative inline-block pb-[0.06em]", className)}>
      <span className="relative z-[1]">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 120 14"
        preserveAspectRatio="none"
        fill="none"
        className="decoration-layer absolute left-[-2%] bottom-[-0.09em] h-[0.26em] w-[104%] overflow-visible"
      >
        {variant === "wavy" && (
          <motion.path
            d="M2 8.5C13 2.5 24 12.5 36 7C48 1.5 60 12 72 6.8C84 1.6 96 12.2 108 6.5C113 4.2 116.5 6.8 118.5 7.4"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={primaryDraw}
            {...animationProps}
          />
        )}

        {variant === "single" && (
          <motion.path
            d="M2 8.5C28 6.2 66 10.6 118 6.8"
            stroke={stroke}
            strokeWidth="3.2"
            strokeLinecap="round"
            variants={primaryDraw}
            {...animationProps}
          />
        )}

        {variant === "double" && (
          <>
            <motion.path
              d="M2 5.2C32 3.2 74 6.8 118 4.2"
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinecap="round"
              variants={primaryDraw}
              {...animationProps}
            />
            <motion.path
              d="M5 10.8C36 9.4 76 12.2 115 9.8"
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinecap="round"
              variants={secondaryDraw}
              {...animationProps}
            />
          </>
        )}
      </svg>
    </span>
  );
}
