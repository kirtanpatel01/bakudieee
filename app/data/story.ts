import type { StickerType } from "~/components/story/ReactionSticker";

export type StoryTone = "funny" | "sarcastic" | "serious";

export type RevealMode = "sentence" | "words" | "chars" | "pop" | "instant" | "progressive";

export type TextScale = "hero" | "lead" | "body" | "aside" | "micro";

export type MotionProfile =
  | "hesitation"
  | "worry"
  | "shock"
  | "sarcasm"
  | "laughter"
  | "anger"
  | "sincere"
  | "stamp"
  | "pop";

export type ScreenComposition =
  | "left-editorial"
  | "centered-impact"
  | "corner-sticker"
  | "split-media"
  | "ceremonial"
  | "intimate-quiet";

export type InlineDecoration =
  | { type: "highlight"; color: "blue" | "yellow" | "orange"; tilt?: "left" | "right" }
  | { type: "underline"; variant?: "wavy" | "double" | "single"; color?: "blue" | "yellow" | "orange" | "navy" }
  | { type: "circle"; color?: "blue" | "yellow" | "orange" | "navy" }
  | { type: "emphasis"; tone?: "default" | "blue" | "yellow" | "orange" };

export interface TextSpan {
  text: string;
  tone?: StoryTone;
  decoration?: InlineDecoration;
  /** Render a custom inline vector mark instead of native OS emoji. */
  vectorAfter?: "heart" | "skull";
}

export interface MediaPlaceholderItem {
  id: string;
  label: string;
  mediaType: "meme" | "audio" | "reaction" | "animation" | "note";
  aspect: "wide" | "square" | "compact";
}

export interface StoryBlock {
  id: string;
  tone: StoryTone;
  scale: TextScale;
  reveal: RevealMode;
  motionProfile?: MotionProfile;
  /** Pause after this block settles before the next block begins (ms). */
  pauseAfter: number;
  text?: string;
  spans?: TextSpan[];
  className?: string;
  placeholderId?: string;
  /** Inline sticker appearing alongside/after this specific line. */
  sticker?: {
    type: StickerType;
    size?: "sm" | "md" | "lg";
    position?: "inline" | "end";
  };
  /** Small inline metaphor visual attached to this line. */
  inlineMetaphor?:
    | "depth"
    | "needle"
    | "height"
    | "diamond"
    | "gold"
    | "price-tag"
    | "compulsory-stamp"
    | "smile-fee";
}

export type SpecialSceneType =
  | "broken-bond-doodle"
  | "shock-interruption"
  | "angry-shake"
  | "bond-break"
  | "bond-comparisons"
  | "fading-decor"
  | "hope-nudge"
  | "mini-game"
  | "victory-lock"
  | "bond-restore"
  | "gift-box"
  | "certificate"
  | "memory-trail"
  | "forward-paths"
  | "two-paths-quiet"
  | "final-stamp";

export interface StoryScreen {
  id: string;
  number: number;
  act: number;
  actLabel: string;
  title: string;
  tone: StoryTone;
  composition: ScreenComposition;
  themeMode?: "cream" | "navy";
  align?: "left" | "center";
  blocks: StoryBlock[];
  mediaPlaceholders?: MediaPlaceholderItem[];
  specialScene?: SpecialSceneType;
  /** Corner or headline-level sticker if positioned at screen level. */
  cornerSticker?: {
    type: StickerType;
    size?: "sm" | "md" | "lg";
  };
  confettiOnComplete?: boolean;
  requiresInteraction?: "mini-game" | "gift-box";
}

export const STORY_SCREENS: StoryScreen[] = [
  // =========================================================================
  // ACT 1 — The suspicious message
  // =========================================================================
  {
    id: "screen-01",
    number: 1,
    act: 1,
    actLabel: "Act 1 · The suspicious message",
    title: "Introduction",
    tone: "serious",
    composition: "corner-sticker",
    cornerSticker: { type: "nervous", size: "md" },
    blocks: [
      {
        id: "s01-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 850,
        spans: [
          { text: "I wanna say " },
          {
            text: "something to you",
            decoration: { type: "emphasis", tone: "blue" },
          },
          { text: "..." },
        ],
      },
      {
        id: "s01-2",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 650,
        spans: [
          { text: "Mane nahi samjhatu k " },
          {
            text: "kemnu kahu",
            decoration: { type: "underline", variant: "single", color: "blue" },
          },
          { text: "..." },
        ],
      },
    ],
  },
  {
    id: "screen-02",
    number: 2,
    act: 1,
    actLabel: "Act 1 · The suspicious message",
    title: "Building suspense",
    tone: "serious",
    composition: "left-editorial",
    blocks: [
      {
        id: "s02-1",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 600,
        text: "I don't know how can I say...",
      },
      {
        id: "s02-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "worry",
        pauseAfter: 600,
        spans: [
          { text: "Khbr nahi aa vanchiya pachi " },
          {
            text: "tu su vicharish",
            decoration: { type: "underline", variant: "single", color: "blue" },
          },
        ],
        sticker: { type: "worried", size: "sm", position: "end" },
      },
      {
        id: "s02-3",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 650,
        text: "Khbr nahi aa vanchiya pachii tu su samjhish",
      },
      {
        id: "s02-4",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 650,
        spans: [
          { text: "But aje nahi toh kale mare " },
          {
            text: "aa vaat tane kehvani j hati",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
        ],
      },
      {
        id: "s02-5",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 850,
        spans: [
          { text: "etle me " },
          {
            text: "himmat karine",
            decoration: { type: "emphasis", tone: "orange" },
          },
          { text: " aje tane kav chu k" },
        ],
        sticker: { type: "determined", size: "sm", position: "end" },
      },
    ],
  },
  {
    id: "screen-03",
    number: 3,
    act: 1,
    actLabel: "Act 1 · The suspicious message",
    title: "The announcement",
    tone: "serious",
    composition: "centered-impact",
    themeMode: "navy",
    specialScene: "shock-interruption",
    blocks: [
      {
        id: "s03-1",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "shock",
        pauseAfter: 850,
        spans: [
          { text: "It has been " },
          {
            text: "ended!",
            decoration: { type: "underline", variant: "double", color: "orange" },
          },
        ],
        sticker: { type: "shocked", size: "md", position: "end" },
      },
      {
        id: "s03-2",
        tone: "sarcastic",
        scale: "aside",
        reveal: "pop",
        motionProfile: "worry",
        pauseAfter: 400,
        text: "You: What ?",
        className:
          "inline-block rounded-md border border-[rgba(255,248,236,0.28)] px-3 py-1 text-[var(--color-secondary)]",
      },
    ],
  },
  {
    id: "screen-04",
    number: 4,
    act: 1,
    actLabel: "Act 1 · The suspicious message",
    title: "The fake breakup",
    tone: "serious",
    composition: "left-editorial",
    specialScene: "broken-bond-doodle",
    blocks: [
      {
        id: "s04-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 700,
        spans: [
          { text: "Our bond bakudieee " },
          {
            text: "apdi friendship",
            decoration: { type: "underline", variant: "wavy", color: "blue" },
          },
          { text: ".. ::(" },
        ],
        sticker: { type: "devastated", size: "sm", position: "end" },
      },
      {
        id: "s04-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 650,
        spans: [
          { text: "han apdi friendship bass atla sudhi j hati have " },
          {
            text: "badhu khatam thayi gyu che",
            decoration: { type: "emphasis", tone: "orange" },
          },
        ],
      },
      {
        id: "s04-3",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 550,
        spans: [
          { text: "have me eni pachar nu " },
          {
            text: "reason",
            decoration: { type: "emphasis", tone: "blue" },
          },
          { text: " kav tane" },
        ],
      },
      {
        id: "s04-4",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "stamp",
        pauseAfter: 450,
        spans: [
          { text: "toh tu " },
          {
            text: "dhyan thi sambhrje...",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
        ],
        sticker: { type: "serious-pose", size: "sm", position: "end" },
      },
    ],
  },

  // =========================================================================
  // ACT 2 — The backchodi begins
  // =========================================================================
  {
    id: "screen-05",
    number: 5,
    act: 2,
    actLabel: "Act 2 · The backchodi begins",
    title: "Modi Ji intervention",
    tone: "serious",
    composition: "split-media",
    mediaPlaceholders: [
      {
        id: "ph-modi",
        label: "[Modi ji's famous dialog, gyanen bhojyam]",
        mediaType: "meme",
        aspect: "wide",
      },
    ],
    blocks: [
      {
        id: "s05-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 550,
        spans: [
          { text: "Toh " },
          {
            text: "sauthi pehla",
            decoration: { type: "underline", variant: "single", color: "blue" },
          },
          { text: " aa vastu tu samjhi le k" },
        ],
        placeholderId: "ph-modi",
      },
    ],
  },
  {
    id: "screen-06",
    number: 6,
    act: 2,
    actLabel: "Act 2 · The backchodi begins",
    title: "Jack enters",
    tone: "sarcastic",
    composition: "split-media",
    mediaPlaceholders: [
      {
        id: "ph-jack",
        label: "[jack's famous dialog mein papa hu papa]",
        mediaType: "meme",
        aspect: "wide",
      },
      {
        id: "ph-cat",
        label: "[that creepy cat meme]",
        mediaType: "meme",
        aspect: "square",
      },
    ],
    blocks: [
      {
        id: "s06-1",
        tone: "funny",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 550,
        spans: [
          { text: "Are yrr modi ji tame " },
          {
            text: "shant beso",
            decoration: { type: "highlight", color: "yellow", tilt: "right" },
          },
          { text: " ne thodik vaar" },
        ],
        sticker: { type: "annoyed", size: "sm", position: "end" },
      },
      {
        id: "s06-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 450,
        text: "han to me su kehto hato ke",
        placeholderId: "ph-jack",
      },
      {
        id: "s06-3",
        tone: "sarcastic",
        scale: "aside",
        reveal: "pop",
        motionProfile: "worry",
        pauseAfter: 350,
        text: "",
        placeholderId: "ph-cat",
      },
    ],
  },
  {
    id: "screen-07",
    number: 7,
    act: 2,
    actLabel: "Act 2 · The backchodi begins",
    title: "The smile problem",
    tone: "funny",
    composition: "left-editorial",
    mediaPlaceholders: [
      {
        id: "ph-shock",
        label: "[shock]",
        mediaType: "reaction",
        aspect: "compact",
      },
    ],
    blocks: [
      {
        id: "s07-1",
        tone: "sarcastic",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "stamp",
        pauseAfter: 550,
        spans: [
          { text: "han chalo have ekdum " },
          {
            text: "serious backchodi bandh",
            decoration: { type: "highlight", color: "blue", tilt: "left" },
          },
        ],
      },
      {
        id: "s07-2",
        tone: "sarcastic",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "laughter",
        pauseAfter: 700,
        spans: [
          { text: "ne oyee tu " },
          {
            text: "hasis na",
            decoration: { type: "underline", variant: "wavy", color: "orange" },
          },
          { text: " " },
          {
            text: "chonmoni",
            decoration: { type: "emphasis", tone: "blue" },
          },
          { text: "..." },
        ],
        sticker: { type: "laughing", size: "sm", position: "end" },
      },
      {
        id: "s07-3",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "shock",
        pauseAfter: 450,
        spans: [
          { text: "heein tu " },
          {
            text: "haju bi hase che",
            decoration: { type: "circle", color: "orange" },
          },
        ],
        sticker: { type: "shocked", size: "md", position: "end" },
        placeholderId: "ph-shock",
      },
    ],
  },
  {
    id: "screen-08",
    number: 8,
    act: 2,
    actLabel: "Act 2 · The backchodi begins",
    title: "The dangerous smile",
    tone: "serious",
    composition: "corner-sticker",
    cornerSticker: { type: "affectionate", size: "md" },
    mediaPlaceholders: [
      {
        id: "ph-jhingalala",
        label: "[Jhingalala huuuhuuu jhingalala huuu huuu]",
        mediaType: "audio",
        aspect: "wide",
      },
    ],
    blocks: [
      {
        id: "s08-1",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 650,
        spans: [
          {
            text: "jo jo jo.... jo have mne tara moh par aa mann mohak mithi pyaari ",
          },
          {
            text: "cutiee patutieee smile",
            tone: "sarcastic",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
          { text: " joyine toh" },
        ],
      },
      {
        id: "s08-2",
        tone: "sarcastic",
        scale: "lead",
        reveal: "progressive",
        motionProfile: "hesitation",
        pauseAfter: 600,
        text: "toh... toh.... toh....",
        sticker: { type: "flustered", size: "sm", position: "end" },
        placeholderId: "ph-jhingalala",
      },
    ],
  },
  {
    id: "screen-09",
    number: 9,
    act: 2,
    actLabel: "Act 2 · The backchodi begins",
    title: "The final warning",
    tone: "funny",
    composition: "left-editorial",
    specialScene: "angry-shake",
    mediaPlaceholders: [
      {
        id: "ph-angry",
        label: "[angry]",
        mediaType: "reaction",
        aspect: "compact",
      },
    ],
    blocks: [
      {
        id: "s09-1",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "anger",
        pauseAfter: 600,
        spans: [
          { text: "Now you've " },
          {
            text: "done it brooo",
            decoration: { type: "highlight", color: "orange", tilt: "right" },
          },
          { text: "....!!!" },
        ],
        sticker: { type: "angry", size: "md", position: "end" },
      },
      {
        id: "s09-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "anger",
        pauseAfter: 450,
        spans: [
          { text: "mara multiiple times na padva chhata pan tu kyar ni " },
          {
            text: "hasti j jay che",
            tone: "sarcastic",
            decoration: { type: "underline", variant: "wavy", color: "blue" },
          },
        ],
        placeholderId: "ph-angry",
      },
    ],
  },

  // =========================================================================
  // ACT 3 — The fake end of the bond
  // =========================================================================
  {
    id: "screen-10",
    number: 10,
    act: 3,
    actLabel: "Act 3 · The end of everything",
    title: "The bond breaks",
    tone: "funny",
    composition: "centered-impact",
    align: "center",
    specialScene: "bond-break",
    mediaPlaceholders: [
      {
        id: "ph-break-anim",
        label: "[show an animation of breaking a bond]",
        mediaType: "animation",
        aspect: "wide",
      },
      {
        id: "ph-khel-khatam",
        label: "[khel khatam betaaa]",
        mediaType: "meme",
        aspect: "compact",
      },
    ],
    blocks: [
      {
        id: "s10-1",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "stamp",
        pauseAfter: 550,
        spans: [
          {
            text: "khel khatam betaaa",
            decoration: { type: "underline", variant: "double", color: "orange" },
          },
        ],
        sticker: { type: "devastated", size: "md", position: "end" },
        placeholderId: "ph-khel-khatam",
      },
    ],
  },
  {
    id: "screen-11",
    number: 11,
    act: 3,
    actLabel: "Act 3 · The end of everything",
    title: "Describing our bond",
    tone: "sarcastic",
    composition: "left-editorial",
    specialScene: "bond-comparisons",
    mediaPlaceholders: [
      {
        id: "ph-personal",
        label: "[personal]",
        mediaType: "note",
        aspect: "compact",
      },
    ],
    blocks: [
      {
        id: "s11-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 500,
        spans: [
          { text: "yeah our " },
          {
            text: "precious bond of friendship",
            decoration: { type: "underline", variant: "single", color: "blue" },
          },
        ],
      },
      {
        id: "s11-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 450,
        inlineMetaphor: "depth",
        spans: [
          { text: "je " },
          { text: "anant kaal", decoration: { type: "emphasis", tone: "blue" } },
          { text: " thi vadhare " },
          { text: "undo", decoration: { type: "underline", variant: "wavy", color: "blue" } },
          { text: " ne hato," },
        ],
      },
      {
        id: "s11-3",
        tone: "sarcastic",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 450,
        inlineMetaphor: "needle",
        spans: [
          { text: "je ek " },
          { text: "soyi ni ani", decoration: { type: "emphasis", tone: "orange" } },
          { text: " thi pn " },
          {
            text: "vadhare jaado",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
          { text: " hato" },
        ],
      },
      {
        id: "s11-4",
        tone: "sarcastic",
        scale: "body",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 450,
        spans: [
          { text: "je ek mamru karta pan vadhare " },
          { text: "majbut", decoration: { type: "circle", color: "orange" } },
          { text: " hato" },
        ],
        sticker: { type: "flexing", size: "sm", position: "end" },
      },
      {
        id: "s11-5",
        tone: "sarcastic",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 400,
        inlineMetaphor: "height",
        spans: [
          { text: "je " },
          {
            text: "tari height karta bi moto hato",
            decoration: { type: "highlight", color: "blue", tilt: "right" },
          },
        ],
        placeholderId: "ph-personal",
      },
    ],
  },
  {
    id: "screen-12",
    number: 12,
    act: 3,
    actLabel: "Act 3 · The end of everything",
    title: "The final goodbye",
    tone: "serious",
    composition: "intimate-quiet",
    specialScene: "fading-decor",
    blocks: [
      {
        id: "s12-1",
        tone: "serious",
        scale: "hero",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 1100,
        spans: [
          { text: "aeno " },
          { text: "the end", decoration: { type: "emphasis", tone: "orange" } },
          { text: " avi chukiyo che " },
          {
            text: "khatam thayi gyu",
            decoration: { type: "underline", variant: "single", color: "navy" },
          },
          { text: " have badhu..." },
        ],
      },
    ],
  },
  {
    id: "screen-13",
    number: 13,
    act: 3,
    actLabel: "Act 3 · The end of everything",
    title: "Unexpected hope",
    tone: "serious",
    composition: "left-editorial",
    specialScene: "hope-nudge",
    blocks: [
      {
        id: "s13-1",
        tone: "sarcastic",
        scale: "lead",
        reveal: "progressive",
        motionProfile: "hesitation",
        pauseAfter: 750,
        text: "but.... but... but...",
        sticker: { type: "hopeful", size: "sm", position: "end" },
      },
      {
        id: "s13-2",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 500,
        spans: [
          { text: "there's still a way to " },
          {
            text: "save this bond",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
          { text: " and for that you've to " },
          {
            text: "win the next game",
            decoration: { type: "underline", variant: "wavy", color: "blue" },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // ACT 4 — The mini-game
  // =========================================================================
  {
    id: "screen-14",
    number: 14,
    act: 4,
    actLabel: "Act 4 · The mini-game",
    title: "Save our bond",
    tone: "serious",
    composition: "left-editorial",
    specialScene: "mini-game",
    requiresInteraction: "mini-game",
    blocks: [
      {
        id: "s14-1",
        tone: "funny",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 250,
        spans: [
          { text: "Save our bond, " },
          {
            text: "Bakudieee!",
            decoration: { type: "underline", variant: "wavy", color: "blue" },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // ACT 5 — Victory and renewal
  // =========================================================================
  {
    id: "screen-15",
    number: 15,
    act: 5,
    actLabel: "Act 5 · The bond is saved",
    title: "Victory",
    tone: "funny",
    composition: "left-editorial",
    specialScene: "victory-lock",
    confettiOnComplete: true,
    blocks: [
      {
        id: "s15-1",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "shock",
        pauseAfter: 320,
        text: "OHHHHHHHHHHHHHHHHHHHHHHHH!!!",
        className: "break-all sm:break-words",
        sticker: { type: "shocked", size: "sm", position: "end" },
      },
      {
        id: "s15-2",
        tone: "funny",
        scale: "lead",
        reveal: "pop",
        motionProfile: "shock",
        pauseAfter: 280,
        text: "WAITTTTTTTTTTTTTTTTTTTTT!!!",
        className: "break-all sm:break-words",
      },
      {
        id: "s15-3",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "shock",
        pauseAfter: 340,
        text: "WHATTTTTTTTTTTTTTTTTTTTT!!!",
        className: "break-all sm:break-words",
      },
      {
        id: "s15-4",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "stamp",
        pauseAfter: 500,
        spans: [
          { text: "BAKUDIEEEEEEE " },
          {
            text: "JITI GYIIII!!!",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
        ],
        sticker: { type: "celebrating", size: "md", position: "end" },
      },
      {
        id: "s15-5",
        tone: "funny",
        scale: "lead",
        reveal: "pop",
        motionProfile: "pop",
        pauseAfter: 300,
        text: "ARE YOU SERIOUSSSS???",
      },
      {
        id: "s15-6",
        tone: "funny",
        scale: "lead",
        reveal: "pop",
        motionProfile: "pop",
        pauseAfter: 340,
        spans: [
          {
            text: "Finallyyyyyy!!!",
            decoration: { type: "underline", variant: "wavy", color: "orange" },
          },
        ],
      },
      {
        id: "s15-7",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 320,
        spans: [
          { text: "Tame successfully aa " },
          {
            text: "bond ne bachavi lidho",
            decoration: { type: "emphasis", tone: "blue" },
          },
          { text: " che!" },
        ],
      },
    ],
  },
  {
    id: "screen-16",
    number: 16,
    act: 5,
    actLabel: "Act 5 · The bond is saved",
    title: "Bond restored",
    tone: "serious",
    composition: "left-editorial",
    specialScene: "bond-restore",
    confettiOnComplete: true,
    mediaPlaceholders: [
      {
        id: "ph-restore-anim",
        label: "[Show animation of two broken pieces of a heart slowly reconnecting.]",
        mediaType: "animation",
        aspect: "wide",
      },
    ],
    blocks: [
      {
        id: "s16-1",
        tone: "sarcastic",
        scale: "aside",
        reveal: "progressive",
        motionProfile: "pop",
        pauseAfter: 450,
        text: "Click... Click...",
      },
      {
        id: "s16-2",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "stamp",
        pauseAfter: 450,
        spans: [
          {
            text: "BOND RESTORED!",
            decoration: { type: "highlight", color: "orange", tilt: "right" },
            vectorAfter: "heart",
          },
        ],
        sticker: { type: "proud", size: "sm", position: "end" },
      },
      {
        id: "s16-3",
        tone: "sarcastic",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 380,
        text: "Congratulations, madam Bakudieee!",
      },
      {
        id: "s16-4",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 420,
        spans: [
          { text: "Tame tamari aankho same tuti rahela aa " },
          { text: "anmol bond", decoration: { type: "emphasis", tone: "blue" } },
          { text: " ne " },
          {
            text: "fari thi jodi didho",
            decoration: { type: "underline", variant: "single", color: "blue" },
          },
          { text: " che." },
        ],
      },
      {
        id: "s16-5",
        tone: "sarcastic",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 360,
        text: "Je bond ne ame officially dead declare kari didho hato...",
        sticker: { type: "solemn", size: "sm", position: "end" },
      },
      {
        id: "s16-6",
        tone: "sarcastic",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 360,
        text: "Je bond no antim sanskar pan almost thai gayo hato...",
      },
      {
        id: "s16-7",
        tone: "sarcastic",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 400,
        text: "Je bond mate shradhanjali ni post pan ready hati...",
      },
      {
        id: "s16-8",
        tone: "funny",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 350,
        spans: [
          { text: "E bond ne tame " },
          {
            text: "fari thi jivto kari didho!",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
        ],
      },
      {
        id: "s16-9",
        tone: "funny",
        scale: "lead",
        reveal: "pop",
        motionProfile: "pop",
        pauseAfter: 300,
        text: "Wahhh re wahhh!",
      },
    ],
  },
  {
    id: "screen-17",
    number: 17,
    act: 5,
    actLabel: "Act 5 · The bond is saved",
    title: "Winning prize reveal",
    tone: "funny",
    composition: "centered-impact",
    align: "center",
    specialScene: "gift-box",
    requiresInteraction: "gift-box",
    cornerSticker: { type: "curious", size: "sm" },
    blocks: [
      {
        id: "s17-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 500,
        text: "Ane have...",
      },
      {
        id: "s17-2",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 350,
        spans: [
          { text: "Tara mate ek " },
          {
            text: "special winning prize",
            tone: "funny",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
          { text: " che!" },
        ],
      },
    ],
  },
  {
    id: "screen-18",
    number: 18,
    act: 5,
    actLabel: "Act 5 · The bond is saved",
    title: "Friendship renewal certificate",
    tone: "serious",
    composition: "ceremonial",
    specialScene: "certificate",
    confettiOnComplete: true,
    blocks: [
      {
        id: "s18-label",
        tone: "sarcastic",
        scale: "micro",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 200,
        text: "YOUR WINNING PRIZE",
        className: "tracking-[0.14em] uppercase",
      },
      {
        id: "s18-title",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "stamp",
        pauseAfter: 320,
        spans: [
          {
            text: "BOND RENEWED!",
            decoration: { type: "highlight", color: "blue", tilt: "left" },
          },
        ],
        sticker: { type: "proud", size: "sm", position: "end" },
      },
      {
        id: "s18-year",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "pop",
        pauseAfter: 400,
        spans: [
          {
            text: "2027",
            decoration: { type: "circle", color: "orange" },
            vectorAfter: "heart",
          },
        ],
      },
      {
        id: "s18-meta-1",
        tone: "serious",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 140,
        text: "Bond Status: Active",
      },
      {
        id: "s18-meta-2",
        tone: "serious",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 140,
        text: "Validity: Next 365 days",
      },
      {
        id: "s18-meta-3",
        tone: "serious",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 140,
        text: "Bond Strength: Unbreakable",
      },
      {
        id: "s18-meta-4",
        tone: "sarcastic",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 140,
        spans: [
          {
            text: "Cancellation Policy: Not available",
            vectorAfter: "skull",
          },
        ],
      },
      {
        id: "s18-meta-5",
        tone: "serious",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 380,
        inlineMetaphor: "smile-fee",
        text: "Renewal Fee: One lifetime smile.",
      },
      {
        id: "s18-p1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 400,
        spans: [
          { text: "Ane aa vakhat apdo bond pela karta pan vadhare moto, " },
          { text: "vadhare strong", decoration: { type: "emphasis", tone: "blue" } },
          { text: " ane " },
          { text: "vadhare kimti", decoration: { type: "emphasis", tone: "orange" } },
          { text: " banse." },
        ],
      },
      {
        id: "s18-p2",
        tone: "funny",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 260,
        inlineMetaphor: "diamond",
        spans: [
          { text: "Heera", decoration: { type: "emphasis", tone: "blue" } },
          { text: " karta pan vadhare " },
          { text: "majbut!", decoration: { type: "underline", variant: "wavy", color: "blue" } },
        ],
      },
      {
        id: "s18-p3",
        tone: "funny",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 260,
        inlineMetaphor: "gold",
        spans: [
          { text: "Sona", decoration: { type: "highlight", color: "yellow", tilt: "left" } },
          { text: " karta pan vadhare " },
          { text: "kimti!", decoration: { type: "emphasis", tone: "default" } },
        ],
      },
      {
        id: "s18-p4",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 380,
        inlineMetaphor: "price-tag",
        spans: [
          { text: "Ane duniya ni badhi expensive vastu karta pan " },
          { text: "vadhare precious!", decoration: { type: "underline", variant: "single", color: "orange" } },
        ],
      },
      {
        id: "s18-p5",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 360,
        spans: [
          { text: "Because some bonds " },
          { text: "don't need a price tag.", decoration: { type: "emphasis", tone: "default" } },
        ],
      },
      {
        id: "s18-p6",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 500,
        spans: [
          { text: "They just need " },
          { text: "two people", decoration: { type: "emphasis", tone: "blue" } },
          { text: " who " },
          {
            text: "genuinely want to keep them.",
            decoration: { type: "underline", variant: "wavy", color: "yellow" },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // ACT 6 — The emotional ending
  // =========================================================================
  {
    id: "screen-19",
    number: 19,
    act: 6,
    actLabel: "Act 6 · The emotional ending",
    title: "A little something from the heart",
    tone: "serious",
    composition: "intimate-quiet",
    specialScene: "memory-trail",
    blocks: [
      {
        id: "s19-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 650,
        text: "Chalo have thodi serious vaat kariye...",
      },
      {
        id: "s19-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 700,
        spans: [
          {
            text: "2026 ma apde ketli badhi vaato kari, ketli badhi backchodi kari, ketli vaar ek bija ne irritate karya, ketli vaar ek bija sathe ",
          },
          { text: "hasya", decoration: { type: "emphasis", tone: "blue" } },
          { text: " ane ketli badhi " },
          {
            text: "memories banavi.",
            decoration: { type: "underline", variant: "single", color: "yellow" },
          },
        ],
      },
      {
        id: "s19-3",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 600,
        spans: [
          { text: "Badhi moments " },
          { text: "perfect nahati,", decoration: { type: "emphasis", tone: "default" } },
          { text: " badhu " },
          { text: "hamesha saru pan nahotu.", decoration: { type: "emphasis", tone: "default" } },
        ],
      },
      {
        id: "s19-4",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 500,
        spans: [
          { text: "Pan aa badhi " },
          { text: "nani moti moments", decoration: { type: "emphasis", tone: "orange" } },
          { text: " j toh apdi " },
          {
            text: "friendship ne special",
            decoration: { type: "underline", variant: "wavy", color: "blue" },
          },
          { text: " banave che." },
        ],
      },
    ],
  },
  {
    id: "screen-20",
    number: 20,
    act: 6,
    actLabel: "Act 6 · The emotional ending",
    title: "Looking forward",
    tone: "serious",
    composition: "left-editorial",
    specialScene: "forward-paths",
    blocks: [
      {
        id: "s20-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 600,
        spans: [
          { text: "I genuinely hope ke " },
          { text: "2027", decoration: { type: "emphasis", tone: "blue" } },
          { text: " ma pan apde aavi j rite " },
          {
            text: "ek bija sathe rahie.",
            decoration: { type: "underline", variant: "single", color: "yellow" },
          },
        ],
      },
      {
        id: "s20-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 550,
        spans: [
          { text: "Vadhare " },
          { text: "hasi'e", decoration: { type: "emphasis", tone: "orange" } },
          { text: ", vadhare " },
          { text: "memories", decoration: { type: "emphasis", tone: "blue" } },
          { text: " banavi'e, vadhare " },
          { text: "adventures", decoration: { type: "emphasis", tone: "default" } },
          { text: " kari'e ane haan..." },
        ],
      },
      {
        id: "s20-3",
        tone: "sarcastic",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "stamp",
        pauseAfter: 450,
        inlineMetaphor: "compulsory-stamp",
        spans: [
          { text: "Ek bija ni " },
          { text: "backchodi", decoration: { type: "emphasis", tone: "blue" } },
          { text: " karvanu bilkul bandh nahi kariye. " },
          {
            text: "E toh compulsory che!",
            tone: "funny",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
        ],
        sticker: { type: "smug", size: "sm", position: "end" },
      },
    ],
  },
  {
    id: "screen-21",
    number: 21,
    act: 6,
    actLabel: "Act 6 · The emotional ending",
    title: "Thank you",
    tone: "serious",
    composition: "intimate-quiet",
    blocks: [
      {
        id: "s21-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 650,
        spans: [
          { text: "Thank you for being " },
          {
            text: "a part of my 2026.",
            decoration: { type: "underline", variant: "single", color: "blue" },
          },
        ],
      },
      {
        id: "s21-2",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 700,
        spans: [
          { text: "Thank you for all the " },
          { text: "smiles", decoration: { type: "emphasis", tone: "orange" } },
          { text: ", " },
          { text: "laughs", decoration: { type: "emphasis", tone: "blue" } },
          { text: ", stupid conversations, random moments and " },
          { text: "memories.", decoration: { type: "underline", variant: "single", color: "yellow" } },
        ],
      },
      {
        id: "s21-3",
        tone: "serious",
        scale: "hero",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 550,
        spans: [
          { text: "Thank you for being " },
          {
            text: "YOU, Bakudieee!",
            decoration: { type: "circle", color: "orange" },
          },
        ],
        sticker: { type: "warm", size: "md", position: "end" },
      },
    ],
  },
  {
    id: "screen-22",
    number: 22,
    act: 6,
    actLabel: "Act 6 · The emotional ending",
    title: "The final message",
    tone: "serious",
    composition: "intimate-quiet",
    specialScene: "two-paths-quiet",
    blocks: [
      {
        id: "s22-1",
        tone: "serious",
        scale: "body",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 750,
        spans: [
          { text: "I don't know ke aagal na varsho ma su thase, pan etlu jarur ichhu chu ke " },
          { text: "apdi friendship", decoration: { type: "emphasis", tone: "blue" } },
          { text: " aavi j rite " },
          {
            text: "grow thati rahe.",
            decoration: { type: "underline", variant: "single", color: "yellow" },
          },
        ],
      },
      {
        id: "s22-2",
        tone: "serious",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "hesitation",
        pauseAfter: 850,
        text: "And remember...",
      },
      {
        id: "s22-3",
        tone: "serious",
        scale: "lead",
        reveal: "instant",
        motionProfile: "sincere",
        pauseAfter: 1200,
        spans: [
          { text: "You are " },
          {
            text: "not just someone who was part of my 2026.",
            decoration: { type: "emphasis", tone: "default" },
          },
          { text: " You are someone I would love to have in " },
          {
            text: "my 2027 and many more years ahead.",
            decoration: { type: "underline", variant: "wavy", color: "blue" },
          },
        ],
      },
    ],
  },
  {
    id: "screen-23",
    number: 23,
    act: 6,
    actLabel: "Act 6 · The emotional ending",
    title: "New Year celebration",
    tone: "funny",
    composition: "left-editorial",
    confettiOnComplete: true,
    blocks: [
      {
        id: "s23-1",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "pop",
        pauseAfter: 550,
        spans: [
          { text: "So here's to " },
          { text: "another year", decoration: { type: "emphasis", tone: "blue" } },
          { text: " of " },
          {
            text: "unlimited backchodi",
            tone: "funny",
            decoration: { type: "highlight", color: "yellow", tilt: "left" },
          },
          { text: ", endless laughter and " },
          {
            text: "countless memories!",
            decoration: { type: "underline", variant: "single", color: "orange" },
          },
        ],
        sticker: { type: "party", size: "sm", position: "end" },
      },
      {
        id: "s23-2",
        tone: "funny",
        scale: "hero",
        reveal: "words",
        motionProfile: "pop",
        pauseAfter: 650,
        spans: [
          { text: "HAPPY NEW YEAR " },
          { text: "2027", decoration: { type: "emphasis", tone: "blue" } },
          { text: " IN ADVANCE, " },
          {
            text: "BAKUDIEEE!",
            decoration: { type: "highlight", color: "yellow", tilt: "right" },
            vectorAfter: "heart",
          },
        ],
      },
      {
        id: "s23-3",
        tone: "sarcastic",
        scale: "aside",
        reveal: "sentence",
        motionProfile: "sarcasm",
        pauseAfter: 450,
        text: "And one last thing...",
        sticker: { type: "smug", size: "sm", position: "end" },
      },
    ],
  },
  {
    id: "screen-24",
    number: 24,
    act: 6,
    actLabel: "Act 6 · The emotional ending",
    title: "Final punchline",
    tone: "funny",
    composition: "left-editorial",
    specialScene: "final-stamp",
    confettiOnComplete: true,
    blocks: [
      {
        id: "s24-1",
        tone: "sarcastic",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "stamp",
        pauseAfter: 550,
        spans: [
          { text: "BOND RENEWAL ACCEPTED. " },
          {
            text: "NO REFUNDS. NO CANCELLATIONS.",
            decoration: { type: "underline", variant: "double", color: "orange" },
          },
        ],
      },
      {
        id: "s24-2",
        tone: "funny",
        scale: "hero",
        reveal: "pop",
        motionProfile: "stamp",
        pauseAfter: 550,
        spans: [
          {
            text: "KHEL KHATAM BETAAA!",
            decoration: { type: "underline", variant: "wavy", color: "orange" },
          },
        ],
        sticker: { type: "celebrating", size: "md", position: "end" },
      },
      {
        id: "s24-3",
        tone: "serious",
        scale: "lead",
        reveal: "sentence",
        motionProfile: "sincere",
        pauseAfter: 350,
        spans: [
          { text: "SEE YOU IN " },
          {
            text: "2027, PARTNER!",
            tone: "funny",
            decoration: { type: "highlight", color: "blue", tilt: "left" },
          },
        ],
        sticker: { type: "waving", size: "md", position: "end" },
      },
    ],
  },
];
