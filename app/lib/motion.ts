import type { Transition, Variants } from "motion/react";

/**
 * Shared Motion configuration and reusable editorial variants.
 * Animations are intentionally smooth, controlled, and light on mobile GPUs.
 */

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const INK_DRAW_EASE: [number, number, number, number] = [0.37, 0, 0.63, 1];

export const defaultTransition: Transition = {
  duration: 0.52,
  ease: EDITORIAL_EASE,
};

export const fastTransition: Transition = {
  duration: 0.28,
  ease: EDITORIAL_EASE,
};

export const drawTransition: Transition = {
  duration: 0.72,
  ease: INK_DRAW_EASE,
};

/** Subtle fade-in without disorienting motion. */
export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45, ease: EDITORIAL_EASE },
  },
};

/** Controlled directional slide with opacity fade. */
export function createSlideVariants(
  direction: "up" | "down" | "left" | "right" = "up",
  distance = 22
): Variants {
  const offset =
    direction === "up"
      ? { y: distance, x: 0 }
      : direction === "down"
        ? { y: -distance, x: 0 }
        : direction === "left"
          ? { x: distance, y: 0 }
          : { x: -distance, y: 0 };

  return {
    hidden: { opacity: 0, ...offset },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: defaultTransition,
    },
  };
}

/** Gentle scale pop for small emphasis moments. */
export const popVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.42, ease: EDITORIAL_EASE },
  },
};

/** Parent container that staggers child entrances cleanly. */
export function createStaggerVariants(
  staggerChildren = 0.08,
  delayChildren = 0
): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}

/** Individual word/character reveal item inside a stagger container. */
export const revealItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: "0.45em",
  },
  visible: {
    opacity: 1,
    y: "0em",
    transition: {
      duration: 0.48,
      ease: EDITORIAL_EASE,
    },
  },
};

/** SVG stroke drawing animation for underlines, circles, and scribbles. */
export function createDrawVariants(delay = 0.15, duration = 0.72): Variants {
  return {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay, duration, ease: INK_DRAW_EASE },
        opacity: { delay, duration: 0.12 },
      },
    },
  };
}

/** Marker highlight sweep animation (scaleX from left). */
export function createHighlightVariants(delay = 0.12): Variants {
  return {
    hidden: { scaleX: 0, opacity: 0.85 },
    visible: {
      scaleX: 1,
      opacity: 1,
      transition: {
        delay,
        duration: 0.52,
        ease: EDITORIAL_EASE,
      },
    },
  };
}

/** Smooth scene/route transition wrapper variants. */
export const sceneVariants: Variants = {
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.46, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.24, ease: EDITORIAL_EASE },
  },
};

/** Shared viewport options so below-the-fold reveals feel snappy and never stuck. */
export const editorialViewport = {
  once: true,
  amount: 0.2,
} as const;
