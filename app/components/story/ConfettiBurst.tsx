import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";

export interface ConfettiBurstProps {
  /** Increment or change key to replay a burst. */
  burstKey?: string | number;
  count?: number;
  className?: string;
}

const COLORS = [
  "var(--color-primary)",
  "var(--color-secondary)",
  "var(--color-accent)",
  "var(--color-foreground)",
];

/**
 * Lightweight, zero-dependency editorial confetti burst using Motion + SVG shapes.
 * Uses only the approved blue/yellow/orange/navy palette (no pink/purple).
 */
export function ConfettiBurst({
  burstKey = 1,
  count = 20,
  className = "",
}: ConfettiBurstProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return null;
  }

  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.14;
    const distance = 68 + ((i * 37) % 92);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * 0.85 - 24;
    const rotate = ((i * 73) % 320) - 160;
    const color = COLORS[i % COLORS.length];
    const shape = i % 3; // 0: pill, 1: dot, 2: star-tick
    const delay = (i % 5) * 0.03;

    return { i, x, y, rotate, color, shape, delay };
  });

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-30 flex items-center justify-center overflow-hidden ${className}`}
    >
      {pieces.map((p) => (
        <motion.span
          key={p.i}
          initial={{ opacity: 0, x: 0, y: 12, scale: 0.4, rotate: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [0, p.x * 0.65, p.x],
            y: [12, p.y - 16, p.y + 42],
            scale: [0.4, 1.05, 0.85],
            rotate: p.rotate,
          }}
          transition={{
            duration: 1.25,
            delay: p.delay,
            ease: EDITORIAL_EASE,
          }}
          style={{ backgroundColor: p.shape !== 2 ? p.color : "transparent" }}
          className={
            p.shape === 0
              ? "absolute h-2.5 w-4 rounded-sm"
              : p.shape === 1
                ? "absolute h-2.5 w-2.5 rounded-full"
                : "absolute h-3.5 w-3.5"
          }
        >
          {p.shape === 2 && (
            <svg viewBox="0 0 16 16" fill="none" className="h-full w-full">
              <path
                d="M8 1L9.8 6.2L15 8L9.8 9.8L8 15L6.2 9.8L1 8L6.2 6.2L8 1Z"
                fill={p.color}
              />
            </svg>
          )}
        </motion.span>
      ))}
    </div>
  );
}
