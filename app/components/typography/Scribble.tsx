import { motion } from "motion/react";
import { createDrawVariants, editorialViewport } from "~/lib/motion";
import { cn } from "~/lib/utils";

export type ScribbleVariant = "wave" | "loop" | "spark" | "arrow";
export type ScribbleColor = "blue" | "yellow" | "orange" | "navy";

export interface ScribbleProps {
  variant?: ScribbleVariant;
  color?: ScribbleColor;
  delay?: number;
  immediate?: boolean;
  className?: string;
}

const strokeColors: Record<ScribbleColor, string> = {
  blue: "var(--color-primary)",
  yellow: "var(--color-secondary)",
  orange: "var(--color-accent)",
  navy: "var(--color-foreground)",
};

const paths: Record<ScribbleVariant, { viewBox: string; d: string; width: string }> = {
  wave: {
    viewBox: "0 0 120 20",
    d: "M3 10C12 3 21 17 31 10C41 3 50 17 60 10C70 3 79 17 89 10C99 3 108 16 117 9",
    width: "w-24",
  },
  loop: {
    viewBox: "0 0 90 36",
    d: "M4 26C18 10 34 8 40 20C45 30 30 33 27 22C24 10 46 6 62 16C71 22 79 18 86 10",
    width: "w-20",
  },
  spark: {
    viewBox: "0 0 42 42",
    d: "M21 4L21 13M21 29L21 38M4 21L13 21M29 21L38 21M9.5 9.5L14.5 14.5M27.5 27.5L32.5 32.5M32.5 9.5L27.5 14.5M14.5 27.5L9.5 32.5",
    width: "w-8",
  },
  arrow: {
    viewBox: "0 0 72 34",
    d: "M4 8C18 22 42 26 64 16M54 9L65 15.5L56 26",
    width: "w-16",
  },
};

export function Scribble({
  variant = "wave",
  color = "yellow",
  delay = 0.2,
  immediate = false,
  className,
}: ScribbleProps) {
  const { viewBox, d, width } = paths[variant];
  const stroke = strokeColors[color];
  const draw = createDrawVariants(delay, 0.7);

  const animationProps = immediate
    ? { initial: "hidden" as const, animate: "visible" as const }
    : {
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: editorialViewport,
      };

  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      fill="none"
      className={cn("decoration-layer inline-block overflow-visible", width, className)}
    >
      <motion.path
        d={d}
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={draw}
        {...animationProps}
      />
    </svg>
  );
}
