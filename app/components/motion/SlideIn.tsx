import { motion, type HTMLMotionProps } from "motion/react";
import {
  EDITORIAL_EASE,
  createSlideVariants,
  editorialViewport,
} from "~/lib/motion";

export interface SlideInProps extends HTMLMotionProps<"div"> {
  direction?: "up" | "down" | "left" | "right";
  distance?: number;
  delay?: number;
  duration?: number;
  immediate?: boolean;
}

export function SlideIn({
  direction = "up",
  distance = 22,
  delay = 0,
  duration = 0.52,
  immediate = false,
  children,
  ...props
}: SlideInProps) {
  const variants = createSlideVariants(direction, distance);

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: editorialViewport })}
      transition={{ delay, duration, ease: EDITORIAL_EASE }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
