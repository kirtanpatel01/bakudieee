import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";
import { PookieHeistEngine } from "~/game/engine";
import { drawEnemyCharacter, drawPlayerMascot } from "~/game/renderer";
import type { Direction, GameSummary, HudSnapshot } from "~/game/types";
import { ConfettiBurst } from "~/components/story/ConfettiBurst";

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 22"
      fill="none"
      className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
    >
      <path
        d="M12 19.8C12 19.8 2.5 13.8 2.5 7.4C2.5 4.4 4.9 2.2 7.8 2.2C9.7 2.2 11.2 3.2 12 4.7C12.8 3.2 14.3 2.2 16.2 2.2C19.1 2.2 21.5 4.4 21.5 7.4C21.5 13.8 12 19.8 12 19.8Z"
        fill={filled ? "#FF795E" : "#EAE2D4"}
        stroke="#17243B"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarIcon({ filled, size = "md" }: { filled: boolean; size?: "sm" | "md" }) {
  const cls = size === "sm" ? "h-4 w-4" : "h-7 w-7";
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={cls}>
      <path
        d="M12 2.5L14.8 8.4L21.3 9.2L16.5 13.7L17.8 20.1L12 17L6.2 20.1L7.5 13.7L2.7 9.2L9.2 8.4L12 2.5Z"
        fill={filled ? "#F4C84A" : "#EAE2D4"}
        stroke="#17243B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Small live animated canvas preview for intro & victory screens. */
function CharacterPreview({ mode }: { mode: "intro" | "victory" }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 220;
    const h = 84;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      if (mode === "intro") {
        drawPlayerMascot(ctx, 64, 46, 56, {
          dir: "right",
          time: t,
          moving: true,
        });
        drawEnemyCharacter(ctx, 156, 46, 54, {
          kind: "cupcake",
          time: t,
          wobblePhase: 0.6,
          frozen: false,
          chasing: false,
        });
      } else {
        drawPlayerMascot(ctx, 110, 48, 62, {
          dir: "down",
          time: t,
          moving: false,
          celebrating: true,
        });
      }

      raf = window.requestAnimationFrame(render);
    };
    raf = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(raf);
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="mx-auto block select-none"
    />
  );
}

const INITIAL_HUD: HudSnapshot = {
  phase: "intro",
  levelIndex: 0,
  levelNumber: 1,
  levelName: "Sugar Rush Garden",
  totalLevels: 3,
  treatsCollected: 0,
  treatsRequired: 6,
  exitUnlocked: false,
  hearts: 3,
  maxHearts: 3,
  score: 0,
  totalScore: 0,
  timeLeftSec: 90,
  activePowerUps: [],
  muted: false,
  hintText: null,
  lastLevelResult: null,
  levelStars: [0, 0, 0],
  failReason: null,
};

export interface PookieHeistGameProps {
  /** Preserved summary if the player already beat the game and returned to Screen 14. */
  completedSummary: GameSummary | null;
  onComplete: (summary: GameSummary) => void;
  /** Called when the player chooses "CLAIM YOUR LOOT" or exits back to story. */
  onClaimLoot: () => void;
  onReturnToStory: () => void;
}

export function PookieHeistGame({
  completedSummary,
  onComplete,
  onClaimLoot,
  onReturnToStory,
}: PookieHeistGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PookieHeistEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [confirmExit, setConfirmExit] = useState(false);
  const [playingReplay, setPlayingReplay] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Mount / cleanly destroy the Canvas engine exactly once per Screen 14 mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new PookieHeistEngine(canvas, {
      onHudChange: (snapshot) => setHud(snapshot),
      onVictoryReady: (summary) => onCompleteRef.current(summary),
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const sendDir = (dir: Direction) => {
    engineRef.current?.inputDirection(dir);
  };

  const showingSavedVictory = Boolean(completedSummary) && !playingReplay && hud.phase === "intro";
  const isPlaying = hud.phase === "playing";
  const totalStars = hud.levelStars.reduce((a, b) => a + b, 0);

  return (
    <div className="relative flex w-full flex-col gap-3">
      {/* Compact top HUD shown during active play / pause */}
      {hud.phase !== "intro" && !showingSavedVictory && (
        <div className="flex w-full flex-col gap-2 rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-background)] px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex shrink-0 rounded bg-[var(--color-foreground)] px-1.5 py-0.5 font-[var(--font-display)] text-[0.65rem] font-extrabold tracking-wider text-[var(--color-background)] uppercase">
                LVL {hud.levelNumber}/{hud.totalLevels}
              </span>
              <span className="truncate font-[var(--font-serious)] text-xs text-[var(--color-foreground)] sm:text-sm">
                {hud.levelName}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Mute toggle */}
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMute()}
                aria-label={hud.muted ? "Unmute sound effects" : "Mute sound effects"}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-muted)] text-[var(--color-foreground)] transition-opacity hover:opacity-80"
              >
                {hud.muted ? (
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                    <path
                      d="M3 8H6L10 4V16L6 12H3V8Z"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                    <path d="M13 8L17 12M17 8L13 12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                    <path
                      d="M3 8H6L10 4V16L6 12H3V8Z"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                    <path d="M13.5 7.5C14.8 8.9 14.8 11.1 13.5 12.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  </svg>
                )}
              </button>

              {/* Pause button */}
              <button
                type="button"
                onClick={() => {
                  if (hud.phase === "playing") engineRef.current?.pause();
                  else if (hud.phase === "paused") engineRef.current?.resume();
                }}
                aria-label={hud.phase === "paused" ? "Resume game" : "Pause game"}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-muted)] text-[var(--color-foreground)] transition-opacity hover:opacity-80"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <rect x="5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
                  <rect x="11.5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            {/* Treats counter + gate status */}
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-[var(--font-display)] tracking-wide ${
                  hud.exitUnlocked
                    ? "bg-[#58B584] text-[#17243B]"
                    : "bg-[var(--color-secondary)] text-[var(--color-foreground)]"
                }`}
              >
                {hud.exitUnlocked
                  ? "GATE OPEN!"
                  : `${hud.treatsCollected} / ${hud.treatsRequired} TREATS`}
              </span>
              <span className="font-[var(--font-display)] tabular-nums text-[var(--color-foreground)]">
                {hud.score} pts
              </span>
            </div>

            {/* Hearts + timer */}
            <div className="flex items-center gap-2.5">
              <div
                aria-label={`${hud.hearts} of ${hud.maxHearts} hearts left`}
                className="flex items-center gap-0.5"
              >
                {Array.from({ length: hud.maxHearts }, (_, i) => (
                  <HeartIcon key={i} filled={i < hud.hearts} />
                ))}
              </div>
              <span
                className={`font-[var(--font-display)] tabular-nums ${
                  hud.timeLeftSec <= 15
                    ? "text-[var(--color-accent)]"
                    : "text-[var(--color-foreground-muted)]"
                }`}
              >
                {formatTime(hud.timeLeftSec)}
              </span>
            </div>
          </div>

          {/* Active power-up timers */}
          {hud.activePowerUps.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {hud.activePowerUps.map((pw) => {
                const pct = Math.max(0, (pw.remainingSec / pw.durationSec) * 100);
                const label =
                  pw.kind === "freeze"
                    ? "Freeze Pop"
                    : pw.kind === "rush"
                      ? "Sugar Rush"
                      : "Sneaky Biscuit";
                const barColor =
                  pw.kind === "freeze"
                    ? "#55B9D6"
                    : pw.kind === "rush"
                      ? "#F4C84A"
                      : "#58B584";
                return (
                  <div
                    key={pw.kind}
                    className="flex items-center gap-1.5 rounded-md border border-[var(--color-foreground)] bg-[var(--color-muted)] px-2 py-0.5 text-[0.68rem] font-bold"
                  >
                    <span>{label}</span>
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-[var(--color-background)]">
                      <div
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                        className="h-full"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main Game Board Container + Overlays */}
      <div className="relative h-[min(49dvh,26rem)] min-h-[18.5rem] w-full overflow-hidden rounded-2xl border-[3px] border-[var(--color-foreground)] bg-[#EAF5EC]">
        <canvas
          ref={canvasRef}
          className="block h-full w-full select-none"
          style={{ touchAction: "none" }}
        />

        {/* One-time Level 1 hint */}
        {isPlaying && hud.hintText && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rounded-lg border-2 border-[var(--color-foreground)] bg-[var(--color-background)] px-3 py-1.5 text-center font-[var(--font-serious)] text-xs leading-snug text-[var(--color-foreground)]">
            {hud.hintText}
          </div>
        )}

        {/* Saved victory summary if returning to Screen 14 after winning */}
        {showingSavedVictory && completedSummary && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[rgba(255,248,236,0.96)] p-5 text-center">
            <CharacterPreview mode="victory" />
            <p className="font-[var(--font-display)] text-[0.7rem] font-extrabold tracking-[0.14em] text-[var(--color-primary)] uppercase">
              Master of the Snackverse
            </p>
            <h3 className="font-[var(--font-funny)] text-2xl text-[var(--color-foreground)]">
              HEIST COMPLETED!
            </h3>
            <div className="flex items-center gap-1">
              {Array.from({ length: completedSummary.maxStars }, (_, i) => (
                <StarIcon key={i} filled={i < completedSummary.totalStars} size="sm" />
              ))}
            </div>
            <p className="font-[var(--font-serious)] text-sm text-[var(--color-foreground-soft)]">
              Total score: <strong>{completedSummary.totalScore}</strong> · {completedSummary.totalStars}/{completedSummary.maxStars} stars
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClaimLoot}
                className="min-h-[46px] cursor-pointer rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)] px-5 font-[var(--font-funny)] text-base tracking-wide text-[var(--color-foreground)] uppercase"
              >
                CLAIM YOUR LOOT
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlayingReplay(true);
                  engineRef.current?.startGame();
                }}
                className="min-h-[46px] cursor-pointer rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-background)] px-4 font-[var(--font-display)] text-xs font-bold uppercase text-[var(--color-foreground)]"
              >
                Play again
              </button>
            </div>
          </div>
        )}

        {/* Intro overlay */}
        <AnimatePresence>
          {hud.phase === "intro" && !showingSavedVictory && (
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[rgba(255,248,236,0.96)] p-4 text-center sm:p-6"
            >
              <CharacterPreview mode="intro" />
              <h3 className="font-[var(--font-funny)] text-2xl leading-tight tracking-wide text-[var(--color-foreground)] sm:text-3xl">
                THE GREAT POOKIE HEIST
              </h3>
              <p className="max-w-[34ch] font-[var(--font-serious)] text-xs leading-relaxed text-[var(--color-foreground)] sm:text-sm">
                Someone hid all the desserts in this maze. Rude behaviour, honestly.
              </p>
              <p className="max-w-[34ch] font-[var(--font-serious)] text-xs leading-relaxed text-[var(--color-foreground-soft)] sm:text-sm">
                Collect the shiny treats, dodge the grumpy guards, and escape with the loot!
              </p>
              <p className="font-[var(--font-sarcastic)] text-xs text-[var(--color-primary)] sm:text-sm">
                Three levels. One tiny criminal mastermind. Absolutely no regrets.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPlayingReplay(true);
                  engineRef.current?.startGame();
                }}
                className="mt-2 min-h-[50px] cursor-pointer rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)] px-6 py-2.5 font-[var(--font-funny)] text-lg tracking-wide text-[var(--color-foreground)] uppercase transition-transform active:translate-y-[2px]"
              >
                LET&apos;S STEAL SOME SNACKS
              </button>
              <p className="font-[var(--font-display)] text-[0.65rem] font-semibold tracking-wider text-[var(--color-foreground-muted)] uppercase">
                Swipe or D-pad · Arrow keys / WASD
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pause overlay */}
        <AnimatePresence>
          {hud.phase === "paused" && (
            <motion.div
              key="paused"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[rgba(23,36,59,0.88)] p-5 text-center text-[var(--color-background)]"
            >
              <h3 className="font-[var(--font-funny)] text-3xl tracking-wide text-[var(--color-secondary)]">
                PAUSED
              </h3>
              {!confirmExit ? (
                <div className="flex w-full max-w-[14rem] flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resume()}
                    className="min-h-[46px] cursor-pointer rounded-xl border-2 border-[var(--color-background)] bg-[var(--color-secondary)] font-[var(--font-display)] text-sm font-extrabold uppercase text-[var(--color-foreground)]"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.restartLevel()}
                    className="min-h-[44px] cursor-pointer rounded-xl border border-[rgba(255,248,236,0.4)] font-[var(--font-display)] text-xs font-bold uppercase text-[var(--color-background)]"
                  >
                    Restart level
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.toggleMute()}
                    className="min-h-[44px] cursor-pointer rounded-xl border border-[rgba(255,248,236,0.4)] font-[var(--font-display)] text-xs font-bold uppercase text-[var(--color-background)]"
                  >
                    Sound: {hud.muted ? "Off" : "On"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmExit(true)}
                    className="min-h-[44px] cursor-pointer font-[var(--font-sarcastic)] text-xs text-[rgba(255,248,236,0.75)] underline"
                  >
                    Return to story
                  </button>
                </div>
              ) : (
                <div className="flex max-w-[17rem] flex-col gap-3">
                  <p className="font-[var(--font-serious)] text-sm">
                    Exit the heist? Current level progress will reset.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmExit(false);
                        onReturnToStory();
                      }}
                      className="min-h-[44px] flex-1 cursor-pointer rounded-xl bg-[var(--color-accent)] font-[var(--font-display)] text-xs font-bold uppercase text-[var(--color-foreground)]"
                    >
                      Yes, exit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmExit(false)}
                      className="min-h-[44px] flex-1 cursor-pointer rounded-xl border border-[rgba(255,248,236,0.5)] font-[var(--font-display)] text-xs font-bold uppercase"
                    >
                      Keep playing
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Level Complete overlay */}
        <AnimatePresence>
          {hud.phase === "level-complete" && hud.lastLevelResult && (
            <motion.div
              key="level-complete"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[rgba(255,248,236,0.96)] p-5 text-center"
            >
              <p className="font-[var(--font-display)] text-[0.7rem] font-extrabold tracking-[0.14em] text-[#3E7B59] uppercase">
                Level {hud.lastLevelResult.levelNumber} cleared!
              </p>
              <h3 className="font-[var(--font-funny)] text-2xl text-[var(--color-foreground)] sm:text-3xl">
                {hud.lastLevelResult.levelName}
              </h3>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((s) => (
                  <StarIcon key={s} filled={s <= hud.lastLevelResult!.stars} />
                ))}
              </div>
              <div className="flex flex-col gap-0.5 font-[var(--font-serious)] text-xs text-[var(--color-foreground-soft)] sm:text-sm">
                <p>Level score: <strong>{hud.lastLevelResult.score}</strong></p>
                <p>
                  Time bonus: +{hud.lastLevelResult.timeBonus} · Hearts bonus: +{hud.lastLevelResult.heartBonus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.nextLevel()}
                className="mt-1 min-h-[48px] cursor-pointer rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-primary)] px-6 font-[var(--font-display)] text-sm font-extrabold tracking-wide text-[var(--color-on-primary)] uppercase"
              >
                Continue to Level {hud.lastLevelResult.levelNumber + 1} →
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Level Failed overlay */}
        <AnimatePresence>
          {hud.phase === "level-failed" && (
            <motion.div
              key="level-failed"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[rgba(255,248,236,0.96)] p-5 text-center"
            >
              <h3 className="font-[var(--font-funny)] text-3xl text-[var(--color-accent)]">
                {hud.failReason === "timeout" ? "TIME'S UP!" : "BUSTED!"}
              </h3>
              <p className="max-w-[28ch] font-[var(--font-serious)] text-sm text-[var(--color-foreground)]">
                {hud.failReason === "timeout"
                  ? "The bakery guards locked the vault! Wanna try a speedier route?"
                  : "Caught by a grumpy dessert guard. Not your finest heist, Bakudieee!"}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => engineRef.current?.restartLevel()}
                  className="min-h-[48px] cursor-pointer rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)] px-6 font-[var(--font-funny)] text-base tracking-wide text-[var(--color-foreground)] uppercase"
                >
                  Retry level
                </button>
                <button
                  type="button"
                  onClick={onReturnToStory}
                  className="min-h-[48px] cursor-pointer rounded-xl border border-[var(--color-rule)] bg-[var(--color-muted)] px-4 font-[var(--font-display)] text-xs font-bold uppercase text-[var(--color-foreground)]"
                >
                  Story
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Final Victory overlay */}
        <AnimatePresence>
          {hud.phase === "victory" && (
            <motion.div
              key="victory"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[rgba(255,248,236,0.97)] p-5 text-center"
            >
              <ConfettiBurst burstKey="heist-victory" count={26} />
              <CharacterPreview mode="victory" />
              <span className="inline-block rounded-md bg-[var(--color-primary)] px-3 py-1 font-[var(--font-display)] text-[0.7rem] font-extrabold tracking-[0.14em] text-[var(--color-on-primary)] uppercase">
                MASTER OF THE SNACKVERSE
              </span>
              <h3 className="font-[var(--font-funny)] text-2xl text-[var(--color-foreground)] sm:text-3xl">
                ALL 3 LEVELS CLEARED!
              </h3>
              <div className="flex items-center gap-1">
                {Array.from({ length: 9 }, (_, i) => (
                  <StarIcon key={i} filled={i < totalStars} size="sm" />
                ))}
              </div>
              <p className="font-[var(--font-serious)] text-sm text-[var(--color-foreground)]">
                Total score: <strong>{hud.totalScore}</strong> · {totalStars}/9 stars
              </p>
              <button
                type="button"
                onClick={onClaimLoot}
                className="mt-1 min-h-[52px] cursor-pointer rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)] px-7 font-[var(--font-funny)] text-lg tracking-wide text-[var(--color-foreground)] uppercase transition-transform active:translate-y-[2px]"
              >
                CLAIM YOUR LOOT
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Compact accessible D-Pad below the board during active gameplay */}
      {isPlaying && (
        <div
          aria-label="Directional game controls"
          className="mx-auto grid w-fit grid-cols-3 gap-2 pt-0.5 select-none"
        >
          <div />
          <button
            type="button"
            aria-label="Move up"
            onPointerDown={(e) => {
              e.preventDefault();
              sendDir("up");
            }}
            onClick={() => sendDir("up")}
            className="flex h-12 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-background)] text-[var(--color-foreground)] active:translate-y-[1px] active:bg-[var(--color-secondary)]"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M5 12L10 7L15 12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div />

          <button
            type="button"
            aria-label="Move left"
            onPointerDown={(e) => {
              e.preventDefault();
              sendDir("left");
            }}
            onClick={() => sendDir("left")}
            className="flex h-12 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-background)] text-[var(--color-foreground)] active:translate-y-[1px] active:bg-[var(--color-secondary)]"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M12 5L7 10L12 15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Move down"
            onPointerDown={(e) => {
              e.preventDefault();
              sendDir("down");
            }}
            onClick={() => sendDir("down")}
            className="flex h-12 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-background)] text-[var(--color-foreground)] active:translate-y-[1px] active:bg-[var(--color-secondary)]"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Move right"
            onPointerDown={(e) => {
              e.preventDefault();
              sendDir("right");
            }}
            onClick={() => sendDir("right")}
            className="flex h-12 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-background)] text-[var(--color-foreground)] active:translate-y-[1px] active:bg-[var(--color-secondary)]"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M8 5L13 10L8 15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
