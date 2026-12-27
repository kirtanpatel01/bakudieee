import { motion, type HTMLMotionProps } from "motion/react";
import { createStaggerVariants, editorialViewport } from "~/lib/motion";

export interface StaggerContainerProps extends HTMLMotionProps<"div"> {
  stagger?: number;
  delay?: number;
  immediate?: boolean;
}

export function StaggerContainer({
  stagger = 0.08,
  delay = 0,
  immediate = false,
  children,
  ...props
}: StaggerContainerProps) {
  const variants = createStaggerVariants(stagger, delay);

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: editorialViewport })}
      {...props}
    >
      {children}
    </motion.div>
  );
}
