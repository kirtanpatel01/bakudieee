import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";
import { cn } from "~/lib/utils";
import type { MediaPlaceholderItem, StoryBlock, StoryScreen } from "~/data/story";
import type { GameSummary } from "~/game/types";
import { PookieHeistGame } from "~/components/game/PookieHeistGame";
import { ConfettiBurst } from "./ConfettiBurst";
import {
  BondBreakStage,
  BondHopeNudge,
  BondLockedBadge,
  BondRestoreStage,
  BondSeparatedFade,
  BrokenBondDoodle,
  CompulsoryStamp,
  CrossedPriceTag,
  DepthMetaphor,
  DiamondMark,
  FloatingStars,
  GiftBoxInteractive,
  GoldToken,
  HeightComparisonDoodle,
  MemoryTrail,
  NeedleThicknessMetaphor,
  RenewalStamp,
  TwoPeoplePath,
} from "./Doodles";
import { MediaPlaceholder } from "./MediaPlaceholder";
import { ReactionSticker } from "./ReactionSticker";
import { StoryTextBlock } from "./StoryTextBlock";

export interface StoryScreenRendererProps {
  screen: StoryScreen;
  revealVersion: number;
  forceComplete: boolean;
  alreadyVisited: boolean;
  onRevealComplete: () => void;
  gameSummary: GameSummary | null;
  onGameComplete: (summary: GameSummary) => void;
  onClaimLoot: () => void;
  onReturnFromGame: () => void;
  giftOpened: boolean;
  onGiftOpen: () => void;
}

function estimateBlockAnimationMs(block: StoryBlock): number {
  if (block.reveal === "instant") return 260;
  if (block.reveal === "progressive" && block.text) {
    const count = block.text.split(" ").length;
    return Math.min(1100, count * 280 + 200);
  }
  if (block.reveal === "chars" && block.text) {
    return Math.min(900, block.text.length * 22 + 220);
  }
  if (block.reveal === "words" && block.text) {
    const wordCount = block.text.split(" ").length;
    return Math.min(950, wordCount * 55 + 240);
  }
  return 300;
}

function renderInlineMetaphor(
  kind: StoryBlock["inlineMetaphor"],
  immediate: boolean
) {
  switch (kind) {
    case "depth":
      return <DepthMetaphor immediate={immediate} />;
    case "needle":
      return <NeedleThicknessMetaphor immediate={immediate} />;
    case "height":
      return <HeightComparisonDoodle immediate={immediate} />;
    case "diamond":
      return <DiamondMark />;
    case "gold":
      return <GoldToken />;
    case "price-tag":
      return <CrossedPriceTag />;
    case "compulsory-stamp":
      return <CompulsoryStamp immediate={immediate} />;
    case "smile-fee":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="decoration-layer inline-block h-5 w-5 shrink-0"
        >
          <circle
            cx="12"
            cy="12"
            r="9.5"
            fill="var(--color-secondary)"
            stroke="var(--color-foreground)"
            strokeWidth="2"
          />
          <circle cx="9" cy="10" r="1.3" fill="var(--color-foreground)" />
          <circle cx="15" cy="10" r="1.3" fill="var(--color-foreground)" />
          <path
            d="M8.5 14C9.5 16 14.5 16 15.5 14"
            stroke="var(--color-foreground)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

export function StoryScreenRenderer({
  screen,
  revealVersion,
  forceComplete,
  alreadyVisited,
  onRevealComplete,
  gameSummary,
  onGameComplete,
  onClaimLoot,
  onReturnFromGame,
  giftOpened,
  onGiftOpen,
}: StoryScreenRendererProps) {
  const prefersReduced = useReducedMotion();
  const totalSteps = screen.blocks.length;

  const startImmediate =
    forceComplete || Boolean(prefersReduced) || (alreadyVisited && revealVersion === 0);

  const [revealedCount, setRevealedCount] = useState<number>(() =>
    startImmediate ? totalSteps : 1
  );
  const [settled, setSettled] = useState<boolean>(startImmediate);
  const [confettiKey, setConfettiKey] = useState(0);

  const placeholdersById = useMemo(() => {
    const map = new Map<string, MediaPlaceholderItem>();
    for (const item of screen.mediaPlaceholders ?? []) {
      map.set(item.id, item);
    }
    return map;
  }, [screen.mediaPlaceholders]);

  useEffect(() => {
    if (startImmediate) {
      setRevealedCount(totalSteps);
      setSettled(true);
      onRevealComplete();
      return;
    }

    setRevealedCount(1);
    setSettled(false);
  }, [screen.id, revealVersion, startImmediate, totalSteps, onRevealComplete]);

  useEffect(() => {
    if (startImmediate || settled) return;

    if (revealedCount < totalSteps) {
      const activeBlock = screen.blocks[revealedCount - 1];
      const waitMs =
        estimateBlockAnimationMs(activeBlock) + activeBlock.pauseAfter;

      const timer = window.setTimeout(() => {
        setRevealedCount((c) => Math.min(c + 1, totalSteps));
      }, waitMs);

      return () => window.clearTimeout(timer);
    }

    const lastBlock = screen.blocks[totalSteps - 1];
    const settleMs = lastBlock ? estimateBlockAnimationMs(lastBlock) + 120 : 120;

    const settleTimer = window.setTimeout(() => {
      setSettled(true);
      onRevealComplete();
      if (screen.confettiOnComplete) {
        setConfettiKey((k) => k + 1);
      }
    }, settleMs);

    return () => window.clearTimeout(settleTimer);
  }, [
    revealedCount,
    totalSteps,
    settled,
    startImmediate,
    screen.blocks,
    screen.confettiOnComplete,
    onRevealComplete,
  ]);

  const isComplete = settled || startImmediate;
  const isNavy = screen.themeMode === "navy";
  const isCertificate = screen.specialScene === "certificate";
  const isCentered = screen.align === "center" || screen.composition === "centered-impact";

  return (
    <div
      className={cn(
        "relative flex w-full flex-1 flex-col justify-center",
        isCentered ? "items-center text-center" : "items-start text-left",
        screen.composition === "intimate-quiet" && "max-w-[38rem] self-center",
        isNavy &&
          "[--color-foreground:#FFF8EC] [--color-foreground-soft:rgba(255,248,236,0.88)] [--color-foreground-muted:rgba(255,248,236,0.68)]"
      )}
    >
      {/* Celebration confetti bursts */}
      {screen.confettiOnComplete && confettiKey > 0 && (
        <ConfettiBurst burstKey={`${screen.id}-${confettiKey}`} count={22} />
      )}
      {screen.specialScene === "gift-box" && giftOpened && (
        <ConfettiBurst burstKey={`gift-${screen.id}`} count={20} />
      )}

      {/* Corner sticker composition (e.g. Screen 01 nervous, Screen 08 affectionate, Screen 17 curious) */}
      {screen.cornerSticker && (
        <div
          className={cn(
            "mb-4 flex w-full",
            isCentered ? "justify-center" : "justify-end"
          )}
        >
          <ReactionSticker
            type={screen.cornerSticker.type}
            size={screen.cornerSticker.size ?? "md"}
            immediate={startImmediate}
            delay={0.28}
          />
        </div>
      )}

      {/* Screen 04 broken-bond doodle */}
      {screen.specialScene === "broken-bond-doodle" && (
        <div className="mb-3">
          <BrokenBondDoodle immediate={startImmediate} />
        </div>
      )}

      {/* Screen 10: [show an animation of breaking a bond] placeholder + SVG animation */}
      {screen.specialScene === "bond-break" && (
        <div className="mb-5 w-full max-w-md">
          {placeholdersById.get("ph-break-anim") && (
            <MediaPlaceholder
              item={placeholdersById.get("ph-break-anim")!}
              immediate={startImmediate}
              delay={0.08}
            >
              <BondBreakStage immediate={startImmediate} />
            </MediaPlaceholder>
          )}
        </div>
      )}

      {/* Screen 12: separated bond fading slowly into stillness */}
      {screen.specialScene === "fading-decor" && (
        <div className="mb-5">
          <BondSeparatedFade immediate={startImmediate} />
        </div>
      )}

      {/* Screen 13: separated bond halves edge slightly closer on hopeful twist */}
      {screen.specialScene === "hope-nudge" && revealedCount >= 2 && (
        <div className="mb-4">
          <BondHopeNudge immediate={startImmediate} />
        </div>
      )}

      {/* Screen 16: [Show animation of two broken pieces of a heart slowly reconnecting.] */}
      {screen.specialScene === "bond-restore" && (
        <div className="mb-4 w-full max-w-md">
          {placeholdersById.get("ph-restore-anim") && (
            <MediaPlaceholder
              item={placeholdersById.get("ph-restore-anim")!}
              immediate={startImmediate}
              delay={0.08}
            >
              <BondRestoreStage immediate={startImmediate} />
            </MediaPlaceholder>
          )}
        </div>
      )}

      {/* Certificate header stars */}
      {isCertificate && (
        <div className="mb-2">
          <FloatingStars />
        </div>
      )}

      {/* Screen 19 subtle memory trail */}
      {screen.specialScene === "memory-trail" && revealedCount >= 2 && (
        <div className="mb-3">
          <MemoryTrail converged={revealedCount >= 4} />
        </div>
      )}

      {/* Main sequenced story blocks + stickers + inline metaphors + placeholders */}
      {screen.specialScene !== "mini-game" && (
      <div
        className={cn(
          "flex w-full flex-col",
          isCertificate ? "gap-1.5 sm:gap-2" : "gap-4 sm:gap-5",
          isCentered && "items-center",
          screen.specialScene === "angry-shake" &&
            !prefersReduced &&
            !startImmediate &&
            "animate-[editorial-shake_0.45s_ease-in-out_0.15s_1]"
        )}
      >
        {screen.blocks.map((block, index) => {
          const blockVisible = index < revealedCount;
          if (!blockVisible) return null;

          const attachedPlaceholder = block.placeholderId
            ? placeholdersById.get(block.placeholderId)
            : undefined;

          const isCertMeta = block.id.startsWith("s18-meta-");

          return (
            <div
              key={`${screen.id}-${revealVersion}-${block.id}`}
              className={cn(
                "flex flex-col gap-2.5",
                isCentered && "items-center",
                isCertMeta && "border-l-2 border-[var(--color-secondary)] pl-3"
              )}
            >
              <div
                className={cn(
                  "flex flex-wrap items-center gap-3",
                  isCentered && "justify-center"
                )}
              >
                {block.inlineMetaphor &&
                  block.inlineMetaphor !== "height" &&
                  block.inlineMetaphor !== "compulsory-stamp" &&
                  renderInlineMetaphor(block.inlineMetaphor, startImmediate)}

                <div className="min-w-0 flex-1 basis-[14rem]">
                  <StoryTextBlock
                    block={block}
                    visible={blockVisible}
                    immediate={startImmediate}
                  />
                </div>

                {block.inlineMetaphor === "compulsory-stamp" &&
                  renderInlineMetaphor("compulsory-stamp", startImmediate)}

                {block.sticker && (
                  <ReactionSticker
                    type={block.sticker.type}
                    size={block.sticker.size ?? "sm"}
                    immediate={startImmediate}
                    delay={0.14}
                  />
                )}
              </div>

              {/* Height comparison sits neatly under line 5 on Screen 11 */}
              {block.inlineMetaphor === "height" && (
                <HeightComparisonDoodle immediate={startImmediate} />
              )}

              {/* Attached MediaPlaceholder */}
              {attachedPlaceholder && (
                <MediaPlaceholder
                  item={attachedPlaceholder}
                  immediate={startImmediate}
                  delay={0.12}
                />
              )}
            </div>
          );
        })}
      </div>
      )}

      {/* Screen 14: The Great Pookie Heist — full 3-level arcade maze game */}
      {screen.specialScene === "mini-game" && (
        <div className="mt-2 w-full">
          <PookieHeistGame
            completedSummary={gameSummary}
            onComplete={onGameComplete}
            onClaimLoot={onClaimLoot}
            onReturnToStory={onReturnFromGame}
          />
        </div>
      )}

      {/* Screen 15: Locked bond badge after victory lines */}
      {screen.specialScene === "victory-lock" && isComplete && (
        <div className="mt-4">
          <BondLockedBadge immediate={startImmediate} />
        </div>
      )}

      {/* Screen 17: Tappable wrapped gift box */}
      {screen.specialScene === "gift-box" && isComplete && (
        <div className="mt-4 flex w-full justify-center">
          <GiftBoxInteractive opened={giftOpened} onOpen={onGiftOpen} />
        </div>
      )}

      {/* Screen 18: Calm two-figure closing motif (no cartoon sticker) */}
      {isCertificate && isComplete && (
        <div className="mt-3">
          <TwoPeoplePath />
        </div>
      )}

      {/* Screen 20 & 22: Connected two-path forward motif */}
      {(screen.specialScene === "forward-paths" ||
        screen.specialScene === "two-paths-quiet") &&
        isComplete && (
          <motion.div
            initial={startImmediate ? false : { opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="mt-4"
          >
            <TwoPeoplePath />
          </motion.div>
        )}

      {/* Screen 24: "OFFICIALLY RENEWED" stamp */}
      {screen.specialScene === "final-stamp" && isComplete && (
        <div className="mt-4">
          <RenewalStamp immediate={startImmediate} />
        </div>
      )}

      {/* Screen 12 generous quiet breathing room */}
      {screen.specialScene === "fading-decor" && (
        <div className="h-12 sm:h-16" aria-hidden="true" />
      )}
    </div>
  );
}
