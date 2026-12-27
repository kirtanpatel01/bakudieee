import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";
import { cn } from "~/lib/utils";

export type StickerType =
  | "nervous"
  | "worried"
  | "determined"
  | "shocked"
  | "devastated"
  | "serious-pose"
  | "annoyed"
  | "laughing"
  | "affectionate"
  | "flustered"
  | "angry"
  | "flexing"
  | "hopeful"
  | "focused"
  | "miss-oops"
  | "celebrating"
  | "proud"
  | "solemn"
  | "curious"
  | "smug"
  | "warm"
  | "party"
  | "waving";

export interface ReactionStickerProps {
  type: StickerType;
  size?: "sm" | "md" | "lg";
  immediate?: boolean;
  delay?: number;
  className?: string;
}

const sizeClasses: Record<NonNullable<ReactionStickerProps["size"]>, string> = {
  sm: "h-11 w-11",
  md: "h-14 w-14 sm:h-16 sm:w-16",
  lg: "h-20 w-20 sm:h-24 sm:w-24",
};

const NAVY = "var(--color-foreground)";
const CREAM = "var(--color-background)";
const BLUE = "var(--color-primary)";
const YELLOW = "var(--color-secondary)";
const ORANGE = "var(--color-accent)";

function renderFaceDetails(type: StickerType) {
  switch (type) {
    case "nervous":
      return (
        <>
          {/* Sweat drop */}
          <path
            d="M57 18C57 18 62 24 62 27.5C62 30.2 59.8 32 57 32C54.2 32 52 30.2 52 27.5C52 24 57 18 57 18Z"
            fill={BLUE}
            stroke={NAVY}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Sideways eyes */}
          <path d="M21 27L29 25" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M43 25L50 27" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="27" cy="34" r="3" fill={NAVY} />
          <circle cx="46" cy="34" r="3" fill={NAVY} />
          {/* Squiggly unsure mouth */}
          <path
            d="M27 47C30 44 33 49 36 46C39 43 42 48 45 45"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      );

    case "worried":
      return (
        <>
          <path d="M20 26C23 23 27 23 29 26" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 26C44 23 48 23 51 26" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          {/* Looking left toward text */}
          <circle cx="24" cy="34" r="3.2" fill={NAVY} />
          <circle cx="43" cy="34" r="3.2" fill={NAVY} />
          <path
            d="M29 48C32 44 39 44 43 48"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      );

    case "determined":
      return (
        <>
          <path d="M20 26L30 29" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M52 26L42 29" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="26" cy="35" r="3.1" fill={NAVY} />
          <circle cx="46" cy="35" r="3.1" fill={NAVY} />
          <path d="M29 46C33 49 40 49 44 45" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );

    case "shocked":
      return (
        <>
          {/* Shock bursts */}
          <path
            d="M11 16L16 21M61 16L56 21M36 5V11"
            stroke={ORANGE}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="26" cy="31" r="5.5" fill={CREAM} stroke={NAVY} strokeWidth="2.6" />
          <circle cx="46" cy="31" r="5.5" fill={CREAM} stroke={NAVY} strokeWidth="2.6" />
          <circle cx="26" cy="31" r="2.2" fill={NAVY} />
          <circle cx="46" cy="31" r="2.2" fill={NAVY} />
          <ellipse cx="36" cy="47" rx="5.2" ry="6.5" fill={ORANGE} stroke={NAVY} strokeWidth="2.6" />
        </>
      );

    case "devastated":
      return (
        <>
          <path d="M20 28C23 25 27 25 30 28" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 28C45 25 49 25 52 28" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          {/* Melodramatic teardrop streams */}
          <path d="M24 36V51M48 36V51" stroke={BLUE} strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="24" cy="34" r="3" fill={NAVY} />
          <circle cx="48" cy="34" r="3" fill={NAVY} />
          <path
            d="M28 49C32 43 40 43 44 49"
            stroke={NAVY}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      );

    case "serious-pose":
      return (
        <>
          <path d="M19 27H30M41 27H52" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <circle cx="25" cy="34" r="2.8" fill={NAVY} />
          <circle cx="46" cy="34" r="2.8" fill={NAVY} />
          <path d="M30 46H42" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          {/* Raised pointing finger */}
          <path
            d="M61 48V30C61 27.5 65 27.5 65 30V48"
            fill={YELLOW}
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      );

    case "annoyed":
      return (
        <>
          <path d="M19 28H31M41 28H53" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          {/* Side-eye pupils */}
          <circle cx="28" cy="32" r="2.8" fill={NAVY} />
          <circle cx="49" cy="32" r="2.8" fill={NAVY} />
          <path d="M28 46L44 45" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );

    case "laughing":
      return (
        <>
          {/* Squinted happy eyes */}
          <path d="M20 33L26 28L31 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M41 33L46 28L52 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Big open laugh */}
          <path
            d="M24 41H48C48 50 42 54 36 54C30 54 24 50 24 41Z"
            fill={ORANGE}
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="40" r="2.6" fill={YELLOW} />
          <circle cx="53" cy="40" r="2.6" fill={YELLOW} />
        </>
      );

    case "affectionate":
      return (
        <>
          <path d="M20 33C22 29 28 29 30 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M42 33C44 29 50 29 52 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="40" r="3.2" fill={ORANGE} opacity="0.7" />
          <circle cx="52" cy="40" r="3.2" fill={ORANGE} opacity="0.7" />
          <path d="M28 44C32 50 40 50 44 44" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          {/* Tiny marigold sparkle */}
          <path d="M58 14L59.5 18.5L64 20L59.5 21.5L58 26L56.5 21.5L52 20L56.5 18.5Z" fill={YELLOW} />
        </>
      );

    case "flustered":
      return (
        <>
          <circle cx="26" cy="32" r="4.8" fill={CREAM} stroke={NAVY} strokeWidth="2.5" />
          <circle cx="46" cy="32" r="4.8" fill={CREAM} stroke={NAVY} strokeWidth="2.5" />
          <circle cx="27" cy="32" r="1.8" fill={NAVY} />
          <circle cx="47" cy="32" r="1.8" fill={NAVY} />
          <circle cx="20" cy="40" r="3" fill={ORANGE} opacity="0.75" />
          <circle cx="52" cy="40" r="3" fill={ORANGE} opacity="0.75" />
          <path
            d="M28 46C31 44 33 48 36 46C39 44 41 48 44 46"
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      );

    case "angry":
      return (
        <>
          {/* Furrowed V-brows */}
          <path d="M19 24L31 30M53 24L41 30" stroke={NAVY} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="25" cy="35" r="2.8" fill={NAVY} />
          <circle cx="47" cy="35" r="2.8" fill={NAVY} />
          {/* Mock-angry scowl */}
          <path d="M27 48C32 42 40 42 45 48" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          {/* Comic puff */}
          <path d="M56 14L61 11M58 19L64 18" stroke={ORANGE} strokeWidth="2.6" strokeLinecap="round" />
        </>
      );

    case "flexing":
      return (
        <>
          <path d="M21 28L29 30M51 28L43 30" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="26" cy="34" r="2.8" fill={NAVY} />
          <circle cx="46" cy="34" r="2.8" fill={NAVY} />
          <path d="M27 44C32 50 40 50 45 44" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          {/* Tiny flexing cartoon arm */}
          <path
            d="M58 46C65 45 67 36 62 32C59 30 57 33 58 36"
            stroke={NAVY}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </>
      );

    case "hopeful":
      return (
        <>
          <circle cx="26" cy="33" r="4" fill={NAVY} />
          <circle cx="46" cy="33" r="4" fill={NAVY} />
          <circle cx="24.8" cy="31.5" r="1.4" fill={CREAM} />
          <circle cx="44.8" cy="31.5" r="1.4" fill={CREAM} />
          <path d="M30 45C33 49 39 49 42 45" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M58 12L60 17L65 19L60 21L58 26L56 21L51 19L56 17Z" fill={YELLOW} />
        </>
      );

    case "focused":
      return (
        <>
          {/* Blue headband */}
          <path d="M13 24C24 20 48 20 59 24" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
          <path d="M21 30L30 32M51 30L42 32" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="26" cy="36" r="2.8" fill={NAVY} />
          <circle cx="46" cy="36" r="2.8" fill={NAVY} />
          <path d="M30 47H42" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );

    case "miss-oops":
      return (
        <>
          <path d="M21 29L29 34L21 39" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M51 29L43 34L51 39" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="36" cy="47" rx="4.2" ry="3.2" fill={ORANGE} stroke={NAVY} strokeWidth="2.4" />
        </>
      );

    case "celebrating":
      return (
        <>
          <path d="M20 33C22 28 28 28 30 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M42 33C44 28 50 28 52 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path
            d="M25 41H47C46 50 41 53 36 53C31 53 26 50 25 41Z"
            fill={ORANGE}
            stroke={NAVY}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Raised cheering arms */}
          <path d="M12 38L5 24M60 38L67 24" stroke={NAVY} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="11" cy="14" r="3" fill={BLUE} />
          <circle cx="61" cy="14" r="3" fill={YELLOW} />
        </>
      );

    case "proud":
      return (
        <>
          <circle cx="26" cy="33" r="3.2" fill={NAVY} />
          {/* Wink */}
          <path d="M41 33C44 29 49 29 52 33" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M26 43C31 50 41 50 46 43" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M57 14L58.8 18.2L63 20L58.8 21.8L57 26L55.2 21.8L51 20L55.2 18.2Z" fill={BLUE} />
        </>
      );

    case "solemn":
      return (
        <>
          <path d="M21 33H30M42 33H51" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M31 46C34 44 38 44 41 46" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          {/* Tiny comic candle beside */}
          <rect x="59" y="34" width="6" height="16" rx="1.5" fill={CREAM} stroke={NAVY} strokeWidth="2" />
          <path d="M62 27C64 29.5 64 32 62 32C60 32 60 29.5 62 27Z" fill={ORANGE} />
        </>
      );

    case "curious":
      return (
        <>
          <circle cx="26" cy="31" r="4.2" fill={NAVY} />
          <circle cx="46" cy="31" r="4.2" fill={NAVY} />
          <circle cx="24.5" cy="29.5" r="1.5" fill={CREAM} />
          <circle cx="44.5" cy="29.5" r="1.5" fill={CREAM} />
          <circle cx="36" cy="46" r="3" fill={ORANGE} stroke={NAVY} strokeWidth="2.2" />
        </>
      );

    case "smug":
      return (
        <>
          <path d="M20 26C23 24 28 24 30 27" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 28H52" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="26" cy="34" r="2.8" fill={NAVY} />
          <circle cx="46" cy="34" r="2.8" fill={NAVY} />
          <path d="M28 45C35 49 44 47 48 41" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );

    case "warm":
      return (
        <>
          <path d="M21 34C23 30 28 30 30 34" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 34C44 30 49 30 51 34" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="20" cy="41" r="3" fill={ORANGE} opacity="0.6" />
          <circle cx="52" cy="41" r="3" fill={ORANGE} opacity="0.6" />
          <path d="M29 45C33 49 39 49 43 45" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );

    case "party":
      return (
        <>
          {/* Striped party hat */}
          <path d="M25 18L36 2L47 18Z" fill={BLUE} stroke={NAVY} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="36" cy="2" r="2.8" fill={ORANGE} />
          <path d="M20 34C22 29 28 29 30 34" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M42 34C44 29 50 29 52 34" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M27 44C32 51 40 51 45 44" stroke={NAVY} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );

    case "waving":
      return null;
  }
}

function getHeadFill(type: StickerType): string {
  if (type === "angry" || type === "shocked") return ORANGE;
  if (
    type === "laughing" ||
    type === "celebrating" ||
    type === "proud" ||
    type === "party" ||
    type === "smug"
  ) {
    return YELLOW;
  }
  return CREAM;
}

export function ReactionSticker({
  type,
  size = "md",
  immediate = false,
  delay = 0.16,
  className,
}: ReactionStickerProps) {
  const prefersReduced = useReducedMotion();

  // Motion vocabulary tailored to emotion
  const motionProps = (() => {
    if (immediate || prefersReduced) {
      return { initial: { opacity: 1 }, animate: { opacity: 1 } };
    }
    switch (type) {
      case "nervous":
      case "worried":
        return {
          initial: { opacity: 0, x: -8, scale: 0.94 },
          animate: { opacity: 1, x: [0, 2, 0], scale: 1 },
          transition: { duration: 0.55, delay, ease: EDITORIAL_EASE },
        };
      case "laughing":
        return {
          initial: { opacity: 0, scale: 0.88 },
          animate: { opacity: 1, scale: 1, rotate: [0, -6, 5, -3, 0] },
          transition: { duration: 0.52, delay, ease: EDITORIAL_EASE },
        };
      case "angry":
      case "shocked":
        return {
          initial: { opacity: 0, scale: 0.8 },
          animate: { opacity: 1, scale: [0.8, 1.08, 1], x: [0, -3, 3, 0] },
          transition: { duration: 0.42, delay, ease: EDITORIAL_EASE },
        };
      case "annoyed":
        return {
          initial: { opacity: 0, x: 12 },
          animate: { opacity: 1, x: 0 },
          transition: { duration: 0.38, delay, ease: EDITORIAL_EASE },
        };
      default:
        return {
          initial: { opacity: 0, scale: 0.86, y: 6 },
          animate: { opacity: 1, scale: 1, y: 0 },
          transition: { duration: 0.42, delay, ease: EDITORIAL_EASE },
        };
    }
  })();

  if (type === "waving") {
    return (
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 118 68"
        fill="none"
        className={cn("decoration-layer h-14 w-24 shrink-0 sm:h-16 sm:w-28", className)}
        {...motionProps}
      >
        {/* Left companion */}
        <rect x="10" y="14" width="42" height="42" rx="19" fill={YELLOW} stroke={NAVY} strokeWidth="3" />
        <circle cx="24" cy="32" r="2.6" fill={NAVY} />
        <circle cx="38" cy="32" r="2.6" fill={NAVY} />
        <path d="M25 41C28 45 34 45 37 41" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10 35L3 24" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />

        {/* Right companion */}
        <rect x="64" y="14" width="42" height="42" rx="19" fill={CREAM} stroke={NAVY} strokeWidth="3" />
        <circle cx="78" cy="32" r="2.6" fill={NAVY} />
        <circle cx="92" cy="32" r="2.6" fill={NAVY} />
        <path d="M79 41C82 45 88 45 91 41" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M106 35L113 24" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />

        {/* Connecting spark between them */}
        <path d="M52 35H64" stroke={BLUE} strokeWidth="3" strokeLinecap="round" />
      </motion.svg>
    );
  }

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 72 72"
      fill="none"
      className={cn("decoration-layer shrink-0 overflow-visible", sizeClasses[size], className)}
      {...motionProps}
    >
      {/* Unified character silhouette: soft rounded bean head with thick navy stroke */}
      <rect
        x="12"
        y="14"
        width="48"
        height="46"
        rx="22"
        fill={getHeadFill(type)}
        stroke={NAVY}
        strokeWidth="3.2"
      />
      {renderFaceDetails(type)}
    </motion.svg>
  );
}

/** Custom vector heart in tangerine/coral + navy outline (replaces OS emoji ❤️). */
export function CustomHeart({ className = "inline-block h-[0.95em] w-[0.95em] align-[-0.1em]" }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="heart"
      viewBox="0 0 28 26"
      fill="none"
      className={className}
    >
      <path
        d="M14 23.5C14 23.5 3 16.5 3 8.8C3 5.2 5.9 2.5 9.2 2.5C11.4 2.5 13.1 3.7 14 5.4C14.9 3.7 16.6 2.5 18.8 2.5C22.1 2.5 25 5.2 25 8.8C25 16.5 14 23.5 14 23.5Z"
        fill={ORANGE}
        stroke={NAVY}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Cute playful vector skull icon for "Cancellation Policy: Not available" (replaces 💀). */
export function CuteSkull({ className = "inline-block h-[1.05em] w-[1.05em] align-[-0.12em]" }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="skull"
      viewBox="0 0 26 26"
      fill="none"
      className={className}
    >
      <path
        d="M5 12C5 6.8 8.6 3 13 3C17.4 3 21 6.8 21 12C21 15 19.6 17.2 17.6 18.4V21.5C17.6 22.3 16.9 23 16.1 23H9.9C9.1 23 8.4 22.3 8.4 21.5V18.4C6.4 17.2 5 15 5 12Z"
        fill={CREAM}
        stroke={NAVY}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="9.8" cy="12" r="2" fill={NAVY} />
      <circle cx="16.2" cy="12" r="2" fill={NAVY} />
      <path d="M11 19V22.5M15 19V22.5" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
