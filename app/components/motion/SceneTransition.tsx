import { motion, type HTMLMotionProps } from "motion/react";
import { sceneVariants } from "~/lib/motion";
import { cn } from "~/lib/utils";

export interface SceneTransitionProps extends HTMLMotionProps<"section"> {
  sceneKey?: string;
}

export function SceneTransition({
  sceneKey,
  className,
  children,
  ...props
}: SceneTransitionProps) {
  return (
    <motion.section
      key={sceneKey}
      variants={sceneVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={cn("w-full", className)}
      {...props}
    >
      {children}
    </motion.section>
  );
}
