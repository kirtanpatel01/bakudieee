import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";
import { cn } from "~/lib/utils";
import { STORY_SCREENS } from "~/data/story";
import type { GameSummary } from "~/game/types";
import { SceneTransition } from "~/components/motion";
import { StoryScreenRenderer } from "./StoryScreenRenderer";

/**
 * Full-screen, mobile-first interactive story player across all 24 screens.
 * Preserves visited screens, mini-game progress, and prize state when navigating.
 */
export function StoryExperience() {
  const totalScreens = STORY_SCREENS.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set());
  const [isRevealComplete, setIsRevealComplete] = useState(false);
  const [forceComplete, setForceComplete] = useState(false);
  const [revealVersion, setRevealVersion] = useState(0);

  // Interactive screen states preserved across backward/forward navigation
  const [gameSummary, setGameSummary] = useState<GameSummary | null>(null);
  const [giftOpened, setGiftOpened] = useState(false);

  const screen = STORY_SCREENS[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalScreens - 1;
  const isNavy = screen.themeMode === "navy";
  const alreadyVisited = completedIds.has(screen.id);

  // Determine whether Continue is locked behind an interactive step
  const isGameScreen = screen.requiresInteraction === "mini-game";
  const interactionBlocked =
    (isGameScreen && !gameSummary) ||
    (screen.requiresInteraction === "gift-box" && !giftOpened);

  const canContinue = isRevealComplete && !interactionBlocked && !isLast;

  const handleRevealComplete = useCallback(() => {
    setIsRevealComplete(true);
    setCompletedIds((prev) => {
      if (prev.has(screen.id)) return prev;
      const next = new Set(prev);
      next.add(screen.id);
      return next;
    });
  }, [screen.id]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(totalScreens - 1, nextIndex));
      if (clamped === currentIndex) return;
      setCurrentIndex(clamped);
      setIsRevealComplete(false);
      setForceComplete(false);
      setRevealVersion(0);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    },
    [currentIndex, totalScreens]
  );

  const handleFinishReveal = useCallback(() => {
    if (!isRevealComplete) {
      setForceComplete(true);
      setIsRevealComplete(true);
    }
  }, [isRevealComplete]);

  const handleReplay = useCallback(() => {
    setForceComplete(false);
    setIsRevealComplete(false);
    setRevealVersion((v) => v + 1);
  }, []);

  const handleContinueOrFinish = useCallback(() => {
    if (!isRevealComplete) {
      handleFinishReveal();
      return;
    }
    if (canContinue) {
      goToIndex(currentIndex + 1);
    }
  }, [isRevealComplete, handleFinishReveal, canContinue, goToIndex, currentIndex]);

  const handlePrevious = useCallback(() => {
    if (!isFirst) {
      goToIndex(currentIndex - 1);
    }
  }, [isFirst, goToIndex, currentIndex]);

  const handleRestart = useCallback(() => {
    goToIndex(0);
  }, [goToIndex]);

  // Desktop keyboard navigation (disabled on mini-game screen so Arrows/WASD control the maze)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isGameScreen) return;

      const target = e.target as HTMLElement | null;
      const isTextInput =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      const isInteractiveTarget =
        target?.tagName === "BUTTON" || target?.tagName === "A";

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevious();
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleContinueOrFinish();
        return;
      }

      if ((e.key === "r" || e.key === "R") && !isTextInput) {
        e.preventDefault();
        handleReplay();
        return;
      }

      // Let Space/Enter trigger focused buttons normally
      if ((e.key === "Enter" || e.key === " ") && !isInteractiveTarget) {
        e.preventDefault();
        handleContinueOrFinish();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handlePrevious,
    handleContinueOrFinish,
    handleReplay,
    isGameScreen,
  ]);

  const progressPct = ((currentIndex + 1) / totalScreens) * 100;
  const formattedIndex = String(screen.number).padStart(2, "0");
  const formattedTotal = String(totalScreens).padStart(2, "0");

  return (
    <div
      className={cn(
        "relative flex min-h-[100dvh] w-full flex-col overflow-x-clip transition-colors duration-500",
        isNavy
          ? "bg-[var(--color-foreground)] text-[var(--color-background)]"
          : "editorial-surface bg-[var(--color-background)] text-[var(--color-foreground)]",
        "pt-[calc(var(--safe-top)+1rem)]",
        "pr-[calc(var(--safe-right)+var(--space-page-x))]",
        "pb-[calc(var(--safe-bottom)+1.15rem)]",
        "pl-[calc(var(--safe-left)+var(--space-page-x))]"
      )}
    >
      {/* Top editorial HUD: Act label, screen counter, replay & restrained progress bar */}
      <header className="mx-auto flex w-full max-w-[var(--space-story-max)] shrink-0 flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <p
            className={cn(
              "font-[var(--font-display)] text-[0.7rem] font-bold tracking-[0.12em] uppercase sm:text-xs",
              isNavy
                ? "text-[rgba(255,248,236,0.72)]"
                : "text-[var(--color-foreground-muted)]"
            )}
          >
            {screen.actLabel}
          </p>

          <div className="flex items-center gap-2">
            {!isGameScreen && (
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay current screen reveal"
              title="Replay reveal (R)"
              className={cn(
                "inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg px-2.5 font-[var(--font-display)] text-xs font-bold tracking-wide uppercase transition-opacity hover:opacity-80 active:scale-95",
                isNavy
                  ? "text-[rgba(255,248,236,0.8)]"
                  : "text-[var(--color-foreground-muted)]"
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
              >
                <path
                  d="M4.5 9.5A5.5 5.5 0 1 1 6.1 13.4M4.5 5.5V9.5H8.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="sr-only sm:not-sr-only sm:ml-1.5">Replay</span>
            </button>
            )}

            <span
              aria-label={`Screen ${screen.number} of ${totalScreens}`}
              className={cn(
                "font-[var(--font-display)] text-xs font-extrabold tabular-nums tracking-wider",
                isNavy ? "text-[var(--color-secondary)]" : "text-[var(--color-foreground)]"
              )}
            >
              {formattedIndex} / {formattedTotal}
            </span>
          </div>
        </div>

        {/* Restrained animated progress bar */}
        <div
          aria-hidden="true"
          className={cn(
            "h-[3px] w-full overflow-hidden rounded-full",
            isNavy ? "bg-[rgba(255,248,236,0.18)]" : "bg-[var(--color-muted)]"
          )}
        >
          <motion.div
            className={cn(
              "h-full rounded-full",
              isNavy ? "bg-[var(--color-secondary)]" : "bg-[var(--color-primary)]"
            )}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
          />
        </div>
      </header>

      {/* Main reading / interactive stage */}
        <main
        onClick={(e) => {
          // Allow tapping empty reading area to finish reveal immediately, without interfering with buttons/links
          if (isRevealComplete || isGameScreen) return;
          const target = e.target as HTMLElement;
          if (target.closest("button, a, canvas")) return;
          handleFinishReveal();
        }}
        className={cn(
          "mx-auto flex w-full max-w-[var(--space-story-max)] flex-1 flex-col justify-center",
          isGameScreen ? "py-2.5 sm:py-4" : "py-6 sm:py-8"
        )}
      >
        <AnimatePresence mode="wait">
          <SceneTransition
            key={screen.id}
            sceneKey={screen.id}
            className="flex flex-1 flex-col justify-center"
          >
            <StoryScreenRenderer
              screen={screen}
              revealVersion={revealVersion}
              forceComplete={forceComplete}
              alreadyVisited={alreadyVisited}
              onRevealComplete={handleRevealComplete}
              gameSummary={gameSummary}
              onGameComplete={setGameSummary}
              onClaimLoot={() => goToIndex(currentIndex + 1)}
              onReturnFromGame={() => goToIndex(currentIndex - 1)}
              giftOpened={giftOpened}
              onGiftOpen={() => setGiftOpened(true)}
            />
          </SceneTransition>
        </AnimatePresence>
      </main>

      {/* Bottom one-handed mobile navigation controls (non-overlapping flex footer) */}
      <footer className="mx-auto flex w-full max-w-[var(--space-story-max)] shrink-0 items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={isFirst}
          className={cn(
            "inline-flex min-h-[46px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-4 font-[var(--font-display)] text-sm font-bold tracking-wide transition-all active:scale-95",
            isFirst
              ? "pointer-events-none opacity-0"
              : isNavy
                ? "cursor-pointer border border-[rgba(255,248,236,0.28)] text-[var(--color-background)] hover:bg-[rgba(255,248,236,0.08)]"
                : "cursor-pointer border-2 border-[var(--color-foreground)] bg-[var(--color-background)] text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
          )}
        >
          <span aria-hidden="true">←</span>
          <span>Previous</span>
        </button>

        {/* Right primary action: Finish reveal -> Continue -> Start over on final screen */}
        <div className="flex items-center gap-2">
          {!isRevealComplete ? (
            <motion.button
              type="button"
              onClick={handleFinishReveal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl px-5 font-[var(--font-sarcastic)] text-sm transition-transform active:scale-95",
                isNavy
                  ? "border border-[rgba(255,248,236,0.3)] text-[rgba(255,248,236,0.85)]"
                  : "border border-dashed border-[var(--color-foreground-muted)] bg-[var(--color-muted)] text-[var(--color-foreground)]"
              )}
            >
              Tap to finish reveal
            </motion.button>
          ) : isLast ? (
            <motion.button
              type="button"
              onClick={handleRestart}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[var(--color-foreground)] bg-[var(--color-secondary)] px-5 font-[var(--font-display)] text-sm font-extrabold tracking-wide text-[var(--color-foreground)] transition-transform active:scale-95"
            >
              <span>Read again</span>
              <span aria-hidden="true">↺</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={handleContinueOrFinish}
              disabled={interactionBlocked}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className={cn(
                "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 font-[var(--font-display)] text-sm font-extrabold tracking-wide transition-all",
                interactionBlocked
                  ? "cursor-not-allowed border border-[var(--color-rule)] bg-[var(--color-muted)] text-[var(--color-foreground-muted)] opacity-75"
                  : isNavy
                    ? "cursor-pointer bg-[var(--color-secondary)] text-[var(--color-foreground)] hover:opacity-95 active:scale-95"
                    : "cursor-pointer border-2 border-[var(--color-foreground)] bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:opacity-95 active:scale-95"
              )}
            >
              <span>
                {isGameScreen && !gameSummary
                  ? "Finish heist to continue"
                  : screen.requiresInteraction === "gift-box" && !giftOpened
                    ? "Tap box to open"
                    : "Continue"}
              </span>
              {!interactionBlocked && <span aria-hidden="true">→</span>}
            </motion.button>
          )}
        </div>
      </footer>
    </div>
  );
}
