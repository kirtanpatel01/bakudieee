import { motion, type HTMLMotionProps } from "motion/react";
import { EDITORIAL_EASE, editorialViewport } from "~/lib/motion";

export interface FadeInProps extends HTMLMotionProps<"div"> {
  delay?: number;
  duration?: number;
  /** When true, animates immediately on mount instead of waiting for viewport entry. */
  immediate?: boolean;
}

export function FadeIn({
  delay = 0,
  duration = 0.48,
  immediate = false,
  children,
  ...props
}: FadeInProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      {...(immediate
        ? { animate: { opacity: 1 } }
        : { whileInView: { opacity: 1 }, viewport: editorialViewport })}
      transition={{ delay, duration, ease: EDITORIAL_EASE }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
