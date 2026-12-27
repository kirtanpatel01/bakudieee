import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EDITORIAL_EASE } from "~/lib/motion";
import { cn } from "~/lib/utils";
import {
  CircleAnnotation,
  DisplayText,
  Emphasis,
  Highlight,
  TextReveal,
  Underline,
} from "~/components/typography";
import type {
  MotionProfile,
  StoryBlock,
  StoryTone,
  TextSpan,
} from "~/data/story";
import { CustomHeart, CuteSkull } from "./ReactionSticker";

const toneClass: Record<StoryTone, string> = {
  funny: "font-tone-funny",
  sarcastic: "font-tone-sarcastic",
  serious: "font-tone-serious",
};

function renderSpan(span: TextSpan, idx: number, immediate: boolean): ReactNode {
  const toneOverride = span.tone ? toneClass[span.tone] : undefined;
  let content: ReactNode = span.text;

  if (span.decoration) {
    const d = span.decoration;
    if (d.type === "highlight") {
      content = (
        <Highlight
          color={d.color}
          tilt={d.tilt ?? "left"}
          immediate={immediate}
          delay={immediate ? 0 : 0.16}
          className={toneOverride}
        >
          {span.text}
        </Highlight>
      );
    } else if (d.type === "underline") {
      content = (
        <Underline
          variant={d.variant ?? "wavy"}
          color={d.color ?? "blue"}
          immediate={immediate}
          delay={immediate ? 0 : 0.2}
          className={toneOverride}
        >
          {span.text}
        </Underline>
      );
    } else if (d.type === "circle") {
      content = (
        <CircleAnnotation
          color={d.color ?? "orange"}
          immediate={immediate}
          delay={immediate ? 0 : 0.22}
          className={toneOverride}
        >
          {span.text}
        </CircleAnnotation>
      );
    } else if (d.type === "emphasis") {
      content = (
        <Emphasis tone={d.tone ?? "default"} className={toneOverride}>
          {span.text}
        </Emphasis>
      );
    }
  } else if (toneOverride) {
    content = <span className={toneOverride}>{span.text}</span>;
  }

  return (
    <span key={idx}>
      {content}
      {span.vectorAfter === "heart" && (
        <>
          {" "}
          <CustomHeart />
        </>
      )}
      {span.vectorAfter === "skull" && (
        <>
          {" "}
          <CuteSkull />
        </>
      )}
    </span>
  );
}

function getProfileMotion(profile: MotionProfile = "sincere") {
  switch (profile) {
    case "hesitation":
      return {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.56, ease: EDITORIAL_EASE },
      };
    case "worry":
      return {
        initial: { opacity: 0, x: -8 },
        animate: { opacity: 1, x: 0 },
        transition: { duration: 0.44, ease: EDITORIAL_EASE },
      };
    case "shock":
      return {
        initial: { opacity: 0, scale: 1.07 },
        animate: { opacity: 1, scale: [1.07, 0.98, 1] },
        transition: { duration: 0.36, ease: EDITORIAL_EASE },
      };
    case "sarcasm":
      return {
        initial: { opacity: 0, x: 10 },
        animate: { opacity: 1, x: 0 },
        transition: { duration: 0.38, ease: EDITORIAL_EASE },
      };
    case "laughter":
      return {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0, rotate: [0, -0.8, 0.6, 0] },
        transition: { duration: 0.46, ease: EDITORIAL_EASE },
      };
    case "anger":
      return {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1, x: [0, -4, 4, -2, 0] },
        transition: { duration: 0.42, ease: EDITORIAL_EASE },
      };
    case "stamp":
      return {
        initial: { opacity: 0, scale: 1.18, y: -4 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.38, ease: EDITORIAL_EASE },
      };
    case "pop":
      return {
        initial: { opacity: 0, scale: 0.92, y: 6 },
        animate: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.36, ease: EDITORIAL_EASE },
      };
    case "sincere":
    default:
      return {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.58, ease: EDITORIAL_EASE },
      };
  }
}

export interface StoryTextBlockProps {
  block: StoryBlock;
  visible: boolean;
  immediate: boolean;
}

/**
 * Renders a story passage with Gujarati-aware semantic highlights, tone font,
 * custom inline vector icons, and emotion-matched motion profile.
 */
export function StoryTextBlock({
  block,
  visible,
  immediate,
}: StoryTextBlockProps) {
  if (!visible) return null;

  const hasContent = Boolean(block.text || (block.spans && block.spans.length > 0));
  if (!hasContent) return null;

  const className = cn(toneClass[block.tone], block.className);

  // Instant reveal or forced completion
  if (immediate || block.reveal === "instant") {
    return (
      <motion.div
        initial={immediate ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: immediate ? 0.01 : 0.75, ease: EDITORIAL_EASE }}
      >
        <DisplayText variant={block.scale} as="p" className={className}>
          {block.spans
            ? block.spans.map((s, i) => renderSpan(s, i, immediate))
            : block.text}
        </DisplayText>
      </motion.div>
    );
  }

  // Progressive beat-by-beat reveal for "toh... toh.... toh...." / "but.... but... but..." / "Click... Click..."
  if (block.reveal === "progressive" && block.text) {
    const tokens = block.text.split(" ");
    return (
      <DisplayText variant={block.scale} as="p" className={className}>
        {tokens.map((token, idx) => (
          <motion.span
            key={`${idx}-${token}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.34,
              delay: idx * 0.28,
              ease: EDITORIAL_EASE,
            }}
            className="inline-block"
          >
            {token}
            {idx < tokens.length - 1 ? "\u00A0" : ""}
          </motion.span>
        ))}
      </DisplayText>
    );
  }

  // Word or character stagger (plain text)
  if ((block.reveal === "words" || block.reveal === "chars") && block.text) {
    return (
      <DisplayText variant={block.scale} as="p" className={className}>
        <TextReveal
          immediate
          text={block.text}
          mode={block.reveal}
          stagger={block.reveal === "chars" ? 0.022 : 0.055}
        />
      </DisplayText>
    );
  }

  // Emotion-driven motion entrance
  const motionSpec = getProfileMotion(block.motionProfile);

  return (
    <motion.div
      initial={motionSpec.initial}
      animate={motionSpec.animate}
      transition={motionSpec.transition}
    >
      <DisplayText variant={block.scale} as="p" className={className}>
        {block.spans
          ? block.spans.map((s, i) => renderSpan(s, i, false))
          : block.text}
      </DisplayText>
    </motion.div>
  );
}
