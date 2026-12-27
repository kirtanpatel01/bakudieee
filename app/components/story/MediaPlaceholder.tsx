import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";
import { cn } from "~/lib/utils";
import type { MediaPlaceholderItem } from "~/data/story";
import { SoundWaveBars } from "./Doodles";

export interface MediaPlaceholderProps {
  item: MediaPlaceholderItem;
  immediate?: boolean;
  delay?: number;
  className?: string;
  /** Optional embedded temporary visual (e.g. bond-break or heart-restore SVG). */
  children?: ReactNode;
}

const badgeLabel: Record<MediaPlaceholderItem["mediaType"], string> = {
  meme: "MEME / AUDIO PLACEHOLDER",
  audio: "AUDIO / MUSIC CUE",
  reaction: "REACTION PLACEHOLDER",
  animation: "ANIMATION PLACEHOLDER",
  note: "ANNOTATION PLACEHOLDER",
};

const badgeAccent: Record<MediaPlaceholderItem["mediaType"], string> = {
  meme: "bg-[var(--color-secondary)] text-[var(--color-on-secondary)]",
  audio: "bg-[var(--color-primary)] text-[var(--color-on-primary)]",
  reaction: "bg-[var(--color-accent)] text-[var(--color-on-accent)]",
  animation: "bg-[var(--color-foreground)] text-[var(--color-background)]",
  note: "bg-[var(--color-background)] text-[var(--color-foreground)] border border-[var(--color-foreground-muted)]",
};

const aspectClasses: Record<MediaPlaceholderItem["aspect"], string> = {
  wide: "min-h-[6.75rem] sm:min-h-[8rem] w-full",
  square: "min-h-[8.5rem] w-full max-w-[15rem] sm:max-w-[16rem]",
  compact: "inline-flex min-h-[2.75rem] w-auto max-w-full",
};

/**
 * Temporary media / animation / reaction placeholder preserving exact
 * bracketed instructions and layout proportions until real assets arrive.
 */
export function MediaPlaceholder({
  item,
  immediate = false,
  delay = 0.08,
  className,
  children,
}: MediaPlaceholderProps) {
  const isCompact = item.aspect === "compact";

  return (
    <motion.figure
      initial={immediate ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        duration: immediate ? 0.01 : 0.4,
        delay: immediate ? 0 : delay,
        ease: EDITORIAL_EASE,
      }}
      className={cn(
        "relative flex flex-col justify-between gap-2 rounded-xl border-2 border-dashed border-[var(--color-foreground-muted)] bg-[var(--color-muted)] px-4 py-3 text-[var(--color-foreground)]",
        aspectClasses[item.aspect],
        isCompact && "flex-row flex-wrap items-center gap-2.5 px-3 py-1.5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-sm px-2 py-0.5 font-[var(--font-display)] text-[0.625rem] font-bold tracking-[0.11em] uppercase",
            badgeAccent[item.mediaType]
          )}
        >
          {badgeLabel[item.mediaType]}
        </span>
      </div>

      {children && <div className="my-1 flex w-full items-center justify-center">{children}</div>}
      {!children && item.mediaType === "audio" && (
        <div className="py-1">
          <SoundWaveBars />
        </div>
      )}

      <figcaption
        className={cn(
          "font-[var(--font-sarcastic)] text-[0.95rem] leading-snug text-[var(--color-foreground)] break-words",
          isCompact && "text-sm"
        )}
      >
        {item.label}
      </figcaption>
    </motion.figure>
  );
}
