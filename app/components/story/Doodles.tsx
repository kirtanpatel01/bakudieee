import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE, createDrawVariants } from "~/lib/motion";

const NAVY = "var(--color-foreground)";
const BLUE = "var(--color-primary)";
const YELLOW = "var(--color-secondary)";
const ORANGE = "var(--color-accent)";
const CREAM = "var(--color-background)";

/** Screen 04: Bond line that develops a crack as the fake breakup begins. */
export function BrokenBondDoodle({ immediate = false }: { immediate?: boolean }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 180 52"
      fill="none"
      className="decoration-layer h-10 w-40 overflow-visible"
      initial={immediate ? "visible" : "hidden"}
      animate="visible"
    >
      <motion.path
        d="M8 28C28 20 46 34 68 25"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinecap="round"
        variants={createDrawVariants(0.12, 0.5)}
      />
      <motion.path
        d="M112 27C132 20 150 34 172 24"
        stroke={NAVY}
        strokeWidth="3.2"
        strokeLinecap="round"
        variants={createDrawVariants(0.22, 0.5)}
      />
      <motion.path
        d="M88 10L84 22L94 26L87 40"
        stroke={ORANGE}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={createDrawVariants(0.45, 0.4)}
      />
    </motion.svg>
  );
}

/** Screen 10: Signature two-piece bond stretches under tension, snaps, and separates. */
export function BondBreakStage({ immediate = false }: { immediate?: boolean }) {
  const prefersReduced = useReducedMotion();
  const skip = immediate || Boolean(prefersReduced);

  return (
    <div className="relative flex h-24 w-full items-center justify-center overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 260 82"
        fill="none"
        className="h-20 w-64 overflow-visible"
      >
        {/* Connecting tether that stretches then snaps */}
        {!skip && (
          <motion.path
            d="M114 41H146"
            stroke={BLUE}
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ opacity: 1, scaleX: 1 }}
            animate={{ opacity: [1, 1, 0], scaleX: [1, 1.5, 0.2] }}
            transition={{ duration: 0.9, times: [0, 0.45, 0.65], ease: EDITORIAL_EASE }}
          />
        )}

        {/* Left bond half: connected -> tiny tension pull -> snap separation */}
        <motion.g
          initial={skip ? { x: -28, rotate: -9 } : { x: 4, rotate: 0 }}
          animate={
            skip
              ? { x: -28, rotate: -9 }
              : { x: [4, -4, -30, -28], rotate: [0, -2, -10, -9] }
          }
          transition={{
            duration: skip ? 0.01 : 1.05,
            times: [0, 0.42, 0.72, 1],
            ease: EDITORIAL_EASE,
          }}
          style={{ originX: "100px", originY: "41px" }}
        >
          <path
            d="M44 41C44 28 54 19 68 19H122L131 33L120 47L129 63H68C54 63 44 54 44 41Z"
            fill={YELLOW}
            stroke={NAVY}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="70" cy="41" r="5" fill={NAVY} />
        </motion.g>

        {/* Right bond half */}
        <motion.g
          initial={skip ? { x: 28, rotate: 9 } : { x: -4, rotate: 0 }}
          animate={
            skip
              ? { x: 28, rotate: 9 }
              : { x: [-4, 4, 30, 28], rotate: [0, 2, 10, 9] }
          }
          transition={{
            duration: skip ? 0.01 : 1.05,
            times: [0, 0.42, 0.72, 1],
            ease: EDITORIAL_EASE,
          }}
          style={{ originX: "160px", originY: "41px" }}
        >
          <path
            d="M127 19H192C206 19 216 28 216 41C216 54 206 63 192 63H134L125 47L136 33L127 19Z"
            fill={ORANGE}
            stroke={NAVY}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="190" cy="41" r="5" fill={NAVY} />
        </motion.g>

        {/* Snap burst */}
        <motion.path
          d="M130 7V17M130 65V75M114 13L121 21M146 13L139 21"
          stroke={BLUE}
          strokeWidth="3"
          strokeLinecap="round"
          initial={skip ? { opacity: 0.85 } : { opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 1, 0.8], scale: [0.5, 1.1, 1] }}
          transition={{ duration: 0.45, delay: skip ? 0 : 0.48, ease: EDITORIAL_EASE }}
        />
      </svg>
    </div>
  );
}

/** Screen 11: Line 2 — extending depth line into an impossibly deep well. */
export function DepthMetaphor({ immediate = false }: { immediate?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 44"
      fill="none"
      className="decoration-layer h-10 w-8 shrink-0"
    >
      <path d="M4 6H32" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
      <motion.path
        d="M18 6V40M13 34L18 40L23 34"
        stroke={BLUE}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={immediate ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: immediate ? 0.01 : 0.75, delay: 0.15, ease: EDITORIAL_EASE }}
      />
    </svg>
  );
}

/** Screen 11: Line 3 — harmless needle tip next to a comically thick expanding bond bar. */
export function NeedleThicknessMetaphor({ immediate = false }: { immediate?: boolean }) {
  return (
    <div aria-hidden="true" className="decoration-layer flex items-center gap-2.5 shrink-0">
      {/* Tiny needle-tip mark */}
      <svg viewBox="0 0 28 16" fill="none" className="h-4 w-7">
        <path d="M2 8H24" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="5" cy="8" r="2.2" stroke={NAVY} strokeWidth="1.5" />
      </svg>
      <span className="font-[var(--font-sarcastic)] text-xs text-[var(--color-foreground-muted)]">
        vs
      </span>
      {/* Comically thick bond bar */}
      <motion.div
        initial={immediate ? { scaleY: 1 } : { scaleY: 0.3 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: immediate ? 0.01 : 0.5, delay: 0.2, ease: EDITORIAL_EASE }}
        className="h-4 w-12 rounded-full border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)]"
      />
    </div>
  );
}

/** Screen 11: Line 5 — playful height comparison ruler rising past her height mark. */
export function HeightComparisonDoodle({ immediate = false }: { immediate?: boolean }) {
  return (
    <div aria-hidden="true" className="decoration-layer flex items-end gap-3 pt-0.5">
      <div className="flex flex-col items-center gap-0.5">
        <div className="h-5 w-3 rounded-t-full border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)]" />
        <span className="font-[var(--font-sarcastic)] text-[0.68rem] text-[var(--color-foreground-muted)]">
          height
        </span>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <motion.div
          initial={immediate ? { scaleY: 1 } : { scaleY: 0.2 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: immediate ? 0.01 : 0.55, delay: 0.25, ease: EDITORIAL_EASE }}
          style={{ originY: 1 }}
          className="h-11 w-3.5 rounded-t-full border-2 border-[var(--color-foreground)] bg-[var(--color-primary)]"
        />
        <span className="font-[var(--font-sarcastic)] text-[0.68rem] text-[var(--color-primary)]">
          bond
        </span>
      </div>
    </div>
  );
}

/** Screen 12: Separated bond halves gently fading into quiet stillness. */
export function BondSeparatedFade({ immediate = false }: { immediate?: boolean }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 220 56"
      fill="none"
      className="decoration-layer h-12 w-48 overflow-visible"
      initial={immediate ? { opacity: 0.28 } : { opacity: 0.72 }}
      animate={{ opacity: 0.28 }}
      transition={{ duration: immediate ? 0.01 : 1.4, ease: EDITORIAL_EASE }}
    >
      <path
        d="M16 28C16 18 24 12 34 12H74L80 23L72 34L79 44H34C24 44 16 38 16 28Z"
        fill={YELLOW}
        stroke={NAVY}
        strokeWidth="2.6"
        strokeLinejoin="round"
        transform="rotate(-7 50 28)"
      />
      <path
        d="M138 12H186C196 12 204 18 204 28C204 38 196 44 186 44H142L135 34L143 23L138 12Z"
        fill={ORANGE}
        stroke={NAVY}
        strokeWidth="2.6"
        strokeLinejoin="round"
        transform="rotate(7 170 28)"
      />
    </motion.svg>
  );
}

/** Screen 13: Separated bond halves glow & edge closer, hinting hope before the game. */
export function BondHopeNudge({ immediate = false }: { immediate?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 66"
      fill="none"
      className="decoration-layer h-14 w-56 overflow-visible"
    >
      <motion.path
        d="M36 33C36 22 44 15 56 15H98L105 27L96 39L103 51H56C44 51 36 44 36 33Z"
        fill={YELLOW}
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
        initial={immediate ? { x: 10 } : { x: -12 }}
        animate={{ x: 10 }}
        transition={{ duration: immediate ? 0.01 : 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
      />
      <motion.path
        d="M136 15H184C196 15 204 22 204 33C204 44 196 51 184 51H141L134 39L143 27L136 15Z"
        fill={ORANGE}
        stroke={NAVY}
        strokeWidth="2.8"
        strokeLinejoin="round"
        initial={immediate ? { x: -10 } : { x: 12 }}
        animate={{ x: -10 }}
        transition={{ duration: immediate ? 0.01 : 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
      />
      {/* Gentle hope spark in center */}
      <motion.path
        d="M120 14L122 21L129 23L122 25L120 32L118 25L111 23L118 21Z"
        fill={BLUE}
        initial={immediate ? { opacity: 1 } : { opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, delay: immediate ? 0 : 0.65 }}
      />
    </svg>
  );
}

/** Screen 15 / 18: Connected, locked bond emblem. */
export function BondLockedBadge({ immediate = false }: { immediate?: boolean }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 210 64"
      fill="none"
      className="decoration-layer h-12 w-44 overflow-visible"
      initial={immediate ? { scale: 1 } : { scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
    >
      <path
        d="M28 32C28 20 37 12 49 12H101L109 25L99 38L107 52H49C37 52 28 44 28 32Z"
        fill={YELLOW}
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M101 12H161C173 12 182 20 182 32C182 44 173 52 161 52H107L99 38L109 25L101 12Z"
        fill={ORANGE}
        stroke={NAVY}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="105" cy="32" r="9" fill={BLUE} stroke={NAVY} strokeWidth="2.8" />
    </motion.svg>
  );
}

/** Screen 16: Two broken heart/bond halves slowly reconnecting and lighting up. */
export function BondRestoreStage({ immediate = false }: { immediate?: boolean }) {
  return (
    <div className="relative flex h-24 w-full items-center justify-center overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox="0 0 220 90"
        fill="none"
        className="h-22 w-56 overflow-visible"
      >
        <motion.path
          d="M110 74C110 74 62 49 62 28C62 17 71 10 81 10C92 10 100 17 104 24L110 34L103 48L110 60V74Z"
          fill={ORANGE}
          stroke={NAVY}
          strokeWidth="3.2"
          strokeLinejoin="round"
          initial={immediate ? { x: 0 } : { x: -34, rotate: -9 }}
          animate={{ x: 0, rotate: 0 }}
          transition={{
            duration: immediate ? 0.01 : 0.95,
            delay: immediate ? 0 : 0.25,
            ease: EDITORIAL_EASE,
          }}
        />
        <motion.path
          d="M110 74V60L103 48L110 34L116 24C120 17 128 10 139 10C149 10 158 17 158 28C158 49 110 74 110 74Z"
          fill={YELLOW}
          stroke={NAVY}
          strokeWidth="3.2"
          strokeLinejoin="round"
          initial={immediate ? { x: 0 } : { x: 34, rotate: 9 }}
          animate={{ x: 0, rotate: 0 }}
          transition={{
            duration: immediate ? 0.01 : 0.95,
            delay: immediate ? 0 : 0.25,
            ease: EDITORIAL_EASE,
          }}
        />
        <motion.path
          d="M110 2V10M86 6L91 12M134 6L129 12"
          stroke={BLUE}
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: immediate ? 0 : 1.05 }}
        />
      </svg>
    </div>
  );
}

/** Screen 17: Tappable wrapped gift box in navy/cream/yellow/orange with open arc. */
export function GiftBoxInteractive({
  opened,
  onOpen,
}: {
  opened: boolean;
  onOpen: () => void;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="flex flex-col items-center gap-3 py-1">
      <motion.button
        type="button"
        onClick={onOpen}
        disabled={opened}
        aria-label={opened ? "Winning prize gift box opened" : "Tap to open winning prize gift box"}
        animate={
          opened || prefersReduced
            ? { y: 0, scale: 1 }
            : { y: [0, -5, 0] }
        }
        transition={
          opened || prefersReduced
            ? { duration: 0.35, ease: EDITORIAL_EASE }
            : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
        }
        whileTap={opened ? undefined : { scale: 0.95 }}
        className="relative flex min-h-[10.5rem] min-w-[10.5rem] cursor-pointer items-center justify-center rounded-2xl focus-visible:outline-2 disabled:cursor-default"
      >
        <svg viewBox="0 0 160 150" fill="none" className="h-36 w-36 overflow-visible sm:h-40 sm:w-40">
          <rect
            x="28"
            y="64"
            width="104"
            height="72"
            rx="10"
            fill={CREAM}
            stroke={NAVY}
            strokeWidth="3.5"
          />
          <rect
            x="70"
            y="64"
            width="20"
            height="72"
            fill={YELLOW}
            stroke={NAVY}
            strokeWidth="3"
          />
          <motion.g
            animate={
              opened
                ? { y: -26, x: 10, rotate: 18, opacity: 0.92 }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
            }
            transition={{ duration: 0.52, ease: EDITORIAL_EASE }}
            style={{ originX: "130px", originY: "56px" }}
          >
            <rect
              x="20"
              y="46"
              width="120"
              height="22"
              rx="6"
              fill={ORANGE}
              stroke={NAVY}
              strokeWidth="3.5"
            />
            <rect
              x="70"
              y="46"
              width="20"
              height="22"
              fill={YELLOW}
              stroke={NAVY}
              strokeWidth="3"
            />
            <path
              d="M80 46C68 30 50 30 52 41C54 47 68 47 80 46Z"
              fill={BLUE}
              stroke={NAVY}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M80 46C92 30 110 30 108 41C106 47 92 47 80 46Z"
              fill={BLUE}
              stroke={NAVY}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </motion.g>
          {opened && (
            <motion.g
              initial={{ y: 24, opacity: 0, scale: 0.7 }}
              animate={{ y: -8, opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.16, ease: EDITORIAL_EASE }}
            >
              <rect
                x="44"
                y="30"
                width="72"
                height="40"
                rx="6"
                fill={CREAM}
                stroke={NAVY}
                strokeWidth="3"
              />
              <path
                d="M56 46H104M56 56H90"
                stroke={BLUE}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </motion.g>
          )}
        </svg>
      </motion.button>

      <p className="font-[var(--font-sarcastic)] text-sm text-[var(--color-foreground-muted)]">
        {opened
          ? "Prize unlocked! Tap Continue to open your certificate."
          : "Tap the gift box to unwrap your prize"}
      </p>
    </div>
  );
}

/** Screen 18 custom vector diamond, gold token, crossed price tag, and warm smile. */
export function DiamondMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 24" fill="none" className="decoration-layer inline-block h-5 w-6 shrink-0">
      <path
        d="M7 3H21L26 9L14 22L2 9L7 3Z"
        fill={BLUE}
        stroke={NAVY}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M2 9H26M9 3L14 22L19 3" stroke={CREAM} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function GoldToken() {
  return (
    <svg aria-hidden="true" viewBox="0 0 26 26" fill="none" className="decoration-layer inline-block h-5 w-5 shrink-0">
      <circle cx="13" cy="13" r="10" fill={YELLOW} stroke={NAVY} strokeWidth="2.2" />
      <path d="M13 7V19M9 11H17" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CrossedPriceTag() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" fill="none" className="decoration-layer inline-block h-5 w-7 shrink-0">
      <path
        d="M3 7H19L28 12L19 17H3V7Z"
        fill={CREAM}
        stroke={NAVY}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="12" r="1.5" fill={NAVY} />
      <path d="M5 20L27 4" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Screen 19: Subtle abstract memory trail converging cleanly. */
export function MemoryTrail({ converged = false }: { converged?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 28"
      fill="none"
      className="decoration-layer h-7 w-44 overflow-visible"
    >
      <motion.path
        d="M8 15C44 6 82 22 124 14C152 8 176 18 192 13"
        stroke={BLUE}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="4 4"
        initial={{ pathLength: 0.4, opacity: 0.5 }}
        animate={{ pathLength: 1, opacity: converged ? 1 : 0.7 }}
        transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
      />
      <circle cx="14" cy="14" r="4" fill={YELLOW} stroke={NAVY} strokeWidth="2" />
      <circle cx="74" cy="15" r="4" fill={CREAM} stroke={NAVY} strokeWidth="2" />
      <circle cx="134" cy="13" r="4" fill={ORANGE} stroke={NAVY} strokeWidth="2" />
      <circle cx="190" cy="13" r="5" fill={BLUE} stroke={NAVY} strokeWidth="2" />
    </svg>
  );
}

/** Screen 20 & 22: Two connected paths / shapes facing forward. */
export function TwoPeoplePath() {
  return (
    <svg aria-hidden="true" viewBox="0 0 140 28" fill="none" className="decoration-layer h-7 w-32">
      <path d="M8 10C48 16 86 8 130 14" stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8 20C48 14 86 22 130 16" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="132" cy="15" r="3.5" fill={YELLOW} stroke={NAVY} strokeWidth="2" />
    </svg>
  );
}

/** Screen 20: Playful "COMPULSORY!" stamp. */
export function CompulsoryStamp({ immediate = false }: { immediate?: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={immediate ? { scale: 1, rotate: -4 } : { scale: 1.5, rotate: -10, opacity: 0 }}
      animate={{ scale: 1, rotate: -4, opacity: 1 }}
      transition={{ duration: immediate ? 0.01 : 0.36, delay: immediate ? 0 : 0.18, ease: EDITORIAL_EASE }}
      className="decoration-layer inline-flex items-center rounded-md border-2 border-[var(--color-primary)] px-2.5 py-0.5 font-[var(--font-funny)] text-xs tracking-wider text-[var(--color-primary)] uppercase"
    >
      COMPULSORY!
    </motion.span>
  );
}

/** Screen 24: "OFFICIALLY RENEWED" editorial ink stamp. */
export function RenewalStamp({ immediate = false }: { immediate?: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={immediate ? { scale: 1, rotate: -5, opacity: 1 } : { scale: 1.55, rotate: -12, opacity: 0 }}
      animate={{ scale: 1, rotate: -5, opacity: 1 }}
      transition={{
        duration: immediate ? 0.01 : 0.44,
        delay: immediate ? 0 : 0.35,
        ease: EDITORIAL_EASE,
      }}
      className="decoration-layer inline-flex items-center gap-2 self-start rounded-md border-[3px] border-[var(--color-accent)] px-3.5 py-1.5 text-[var(--color-accent)]"
    >
      <span className="font-[var(--font-funny)] text-sm tracking-[0.14em] uppercase sm:text-base">
        OFFICIALLY RENEWED
      </span>
    </motion.div>
  );
}

/** Screen 18 & 23: Subtle non-looping or gentle stars. */
export function FloatingStars() {
  return (
    <div aria-hidden="true" className="decoration-layer flex items-center gap-2.5">
      {[YELLOW, BLUE, ORANGE].map((color, idx) => (
        <svg key={idx} viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <path
            d="M10 1L12.3 7.7L19 10L12.3 12.3L10 19L7.7 12.3L1 10L7.7 7.7L10 1Z"
            fill={color}
          />
        </svg>
      ))}
    </div>
  );
}

/** Screen 08: Rhythmic sound-wave bars inside audio placeholder. */
export function SoundWaveBars() {
  const prefersReduced = useReducedMotion();
  const heights = [12, 22, 16, 26, 18, 24, 14];

  return (
    <div aria-hidden="true" className="decoration-layer flex h-7 items-center gap-1.5">
      {heights.map((h, i) => (
        <motion.span
          key={i}
          className="w-1.5 rounded-full bg-[var(--color-primary)]"
          style={{ height: h }}
          animate={prefersReduced ? undefined : { scaleY: [0.6, 1.15, 0.75, 1] }}
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 1.1,
                  delay: i * 0.08,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }
          }
        />
      ))}
    </div>
  );
}
