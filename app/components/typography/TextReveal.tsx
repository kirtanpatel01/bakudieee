import { motion } from "motion/react";
import {
  createStaggerVariants,
  editorialViewport,
  revealItemVariants,
} from "~/lib/motion";
import { cn } from "~/lib/utils";

export interface TextRevealProps {
  text: string;
  mode?: "words" | "chars";
  stagger?: number;
  delay?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Splits a plain string into staggered word or character motion spans.
 * Preserves natural line wrapping for words and keeps full text accessible.
 */
export function TextReveal({
  text,
  mode = "words",
  stagger = mode === "chars" ? 0.025 : 0.06,
  delay = 0,
  immediate = false,
  className,
}: TextRevealProps) {
  const units = mode === "chars" ? Array.from(text) : text.split(" ");
  const containerVariants = createStaggerVariants(stagger, delay);

  return (
    <motion.span
      className={cn("inline", className)}
      variants={containerVariants}
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: editorialViewport })}
      aria-label={text}
    >
      {units.map((unit, index) => {
        const isLast = index === units.length - 1;
        const display = unit === " " ? "\u00A0" : unit;

        return (
          <span
            key={`${index}-${unit}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
          >
            <motion.span
              className="inline-block will-change-transform"
              variants={revealItemVariants}
            >
              {display}
            </motion.span>
            {mode === "words" && !isLast ? "\u00A0" : null}
          </span>
        );
      })}
    </motion.span>
  );
}
