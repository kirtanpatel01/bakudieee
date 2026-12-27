import type {
  BonusKind,
  Direction,
  EnemyKind,
  LevelDefinition,
  PowerUpKind,
} from "./types";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: "circle" | "star" | "rect";
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RenderEnemy {
  kind: EnemyKind;
  x: number;
  y: number;
  dir: Direction;
  chasing: boolean;
  wobblePhase: number;
}

export interface RenderCollectible {
  col: number;
  row: number;
  kind: "treat" | BonusKind | PowerUpKind;
  collected: boolean;
  bobOffset: number;
}

export interface RenderState {
  level: LevelDefinition;
  time: number;
  tileSize: number;
  offsetX: number;
  offsetY: number;
  shakeX: number;
  shakeY: number;
  player: {
    x: number;
    y: number;
    dir: Direction;
    moving: boolean;
    invulnSec: number;
    bumpX: number;
    bumpY: number;
    speedBoosted: boolean;
    sneaky: boolean;
    celebrating: boolean;
  };
  enemies: RenderEnemy[];
  enemiesFrozen: boolean;
  treats: RenderCollectible[];
  bonuses: RenderCollectible[];
  powerUps: RenderCollectible[];
  exit: { col: number; row: number; unlocked: boolean; unlockPulse: number };
  particles: Particle[];
  floatingTexts: FloatingText[];
  reducedMotion: boolean;
}

const NAVY = "#17243B";
const CREAM = "#FFF8EC";
const YELLOW = "#F4C84A";
const ORANGE = "#FF795E";
const SKY = "#55B9D6";
const BLUE = "#3978E8";
const MINT = "#58B584";
const PLUM = "#70559B";
const CARAMEL = "#C97D3A";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 5,
  rotation = 0
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotation + (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawWallTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  level: LevelDefinition,
  col: number,
  row: number
) {
  const { wallTop, wallSide } = level.theme;
  const r = Math.max(4, s * 0.18);
  const bevel = Math.max(3, s * 0.14);

  // Side / depth bevel
  ctx.fillStyle = wallSide;
  roundRect(ctx, x + 0.5, y + 0.5, s - 1, s - 1, r);
  ctx.fill();

  // Top face
  ctx.fillStyle = wallTop;
  roundRect(ctx, x + 1, y + 1, s - 2, s - bevel - 1, r * 0.85);
  ctx.fill();

  // Crisp cartoon navy outline
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(1.5, s * 0.055);
  roundRect(ctx, x + 1, y + 1, s - 2, s - 2, r);
  ctx.stroke();

  // Tiny theme prop detail on select tiles (subtle, never obscuring paths)
  if ((col * 7 + row * 13) % 5 === 0) {
    ctx.fillStyle = "rgba(255,248,236,0.22)";
    ctx.beginPath();
    ctx.arc(x + s * 0.34, y + s * 0.32, Math.max(1.6, s * 0.065), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloorTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  level: LevelDefinition,
  col: number,
  row: number
) {
  ctx.fillStyle = (col + row) % 2 === 0 ? level.theme.floorA : level.theme.floorB;
  ctx.fillRect(x, y, s + 0.5, s + 0.5);

  if ((col * 3 + row * 5) % 7 === 0) {
    ctx.fillStyle = "rgba(23,36,59,0.06)";
    ctx.beginPath();
    ctx.arc(x + s * 0.5, y + s * 0.5, Math.max(1.2, s * 0.055), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawExitGate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  unlocked: boolean,
  time: number,
  unlockPulse: number
) {
  const half = s * 0.44;
  ctx.save();

  if (unlockPulse > 0) {
    ctx.strokeStyle = MINT;
    ctx.globalAlpha = unlockPulse;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, s * (0.45 + (1 - unlockPulse) * 0.8), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Door frame
  roundRect(ctx, cx - half, cy - half, half * 2, half * 2, s * 0.16);
  ctx.fillStyle = unlocked ? MINT : "#2A3650";
  ctx.fill();
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.stroke();

  if (unlocked) {
    // Inviting glowing doorway
    const glow = 0.72 + Math.sin(time * 5.5) * 0.22;
    ctx.fillStyle = `rgba(244,200,74,${glow})`;
    roundRect(ctx, cx - half * 0.65, cy - half * 0.65, half * 1.3, half * 1.3, s * 0.1);
    ctx.fill();

    // Up/star mark
    ctx.fillStyle = NAVY;
    drawStar(ctx, cx, cy, s * 0.2, s * 0.09, 4, time * 1.2);
    ctx.fill();
  } else {
    // Locked gate bars
    ctx.strokeStyle = "rgba(255,248,236,0.45)";
    ctx.lineWidth = Math.max(1.8, s * 0.05);
    for (const dx of [-0.2, 0, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * dx, cy - half * 0.75);
      ctx.lineTo(cx + s * dx, cy + half * 0.75);
      ctx.stroke();
    }

    // Mini padlock badge
    ctx.fillStyle = YELLOW;
    roundRect(ctx, cx - s * 0.14, cy - s * 0.04, s * 0.28, s * 0.22, s * 0.05);
    ctx.fill();
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = Math.max(1.5, s * 0.045);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.06, s * 0.09, Math.PI, 0);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTreat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  time: number,
  bobOffset: number,
  reducedMotion: boolean
) {
  const bob = reducedMotion ? 0 : Math.sin(time * 4 + bobOffset) * s * 0.07;
  const rot = reducedMotion ? 0 : Math.sin(time * 2.2 + bobOffset) * 0.18;

  ctx.save();
  // Soft shadow
  ctx.fillStyle = "rgba(23,36,59,0.14)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.26, s * 0.18, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, cy + bob);
  ctx.rotate(rot);

  drawStar(ctx, 0, 0, s * 0.28, s * 0.13, 5, 0);
  ctx.fillStyle = YELLOW;
  ctx.fill();
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(1.6, s * 0.055);
  ctx.lineJoin = "round";
  ctx.stroke();

  // Tiny glint dot
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.arc(-s * 0.06, -s * 0.07, s * 0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBonus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  kind: BonusKind,
  time: number,
  bobOffset: number,
  reducedMotion: boolean
) {
  const bob = reducedMotion ? 0 : Math.sin(time * 3.2 + bobOffset) * s * 0.06;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(1.5, s * 0.05);

  if (kind === "donut") {
    ctx.fillStyle = ORANGE;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Donut frosting ring
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.arc(0, -s * 0.02, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Donut hole
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "cookie") {
    ctx.fillStyle = CARAMEL;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = NAVY;
    for (const [dx, dy] of [
      [-0.08, -0.07],
      [0.08, -0.04],
      [-0.02, 0.09],
      [0.09, 0.08],
    ]) {
      ctx.beginPath();
      ctx.arc(s * dx, s * dy, s * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mini celebratory cake slice
    ctx.fillStyle = CREAM;
    roundRect(ctx, -s * 0.22, -s * 0.12, s * 0.44, s * 0.3, s * 0.06);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ORANGE;
    roundRect(ctx, -s * 0.22, -s * 0.14, s * 0.44, s * 0.12, s * 0.05);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.arc(0, -s * 0.21, s * 0.065, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawPowerUp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  kind: PowerUpKind,
  time: number,
  reducedMotion: boolean
) {
  const pulse = reducedMotion ? 1 : 1 + Math.sin(time * 5) * 0.08;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);

  // Soft badge halo
  ctx.fillStyle =
    kind === "freeze"
      ? "rgba(85,185,214,0.28)"
      : kind === "rush"
        ? "rgba(244,200,74,0.34)"
        : "rgba(88,181,132,0.28)";
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(1.6, s * 0.05);

  if (kind === "freeze") {
    // Ice pop stick
    ctx.fillStyle = CREAM;
    roundRect(ctx, -s * 0.05, s * 0.08, s * 0.1, s * 0.22, s * 0.04);
    ctx.fill();
    ctx.stroke();
    // Ice pop body
    ctx.fillStyle = SKY;
    roundRect(ctx, -s * 0.18, -s * 0.25, s * 0.36, s * 0.38, s * 0.14);
    ctx.fill();
    ctx.stroke();
    // Gloss stripe
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = Math.max(1.5, s * 0.045);
    ctx.beginPath();
    ctx.moveTo(-s * 0.08, -s * 0.15);
    ctx.lineTo(-s * 0.08, s * 0.03);
    ctx.stroke();
  } else if (kind === "rush") {
    // Sugar Rush lightning badge
    ctx.fillStyle = YELLOW;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ORANGE;
    ctx.beginPath();
    ctx.moveTo(s * 0.04, -s * 0.18);
    ctx.lineTo(-s * 0.12, s * 0.02);
    ctx.lineTo(-s * 0.01, s * 0.02);
    ctx.lineTo(-s * 0.06, s * 0.19);
    ctx.lineTo(s * 0.13, -s * 0.02);
    ctx.lineTo(s * 0.01, -s * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Sneaky Biscuit mask/cloak cookie
    ctx.fillStyle = MINT;
    roundRect(ctx, -s * 0.25, -s * 0.18, s * 0.5, s * 0.36, s * 0.14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.arc(-s * 0.09, 0, s * 0.055, 0, Math.PI * 2);
    ctx.arc(s * 0.09, 0, s * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawPlayerMascot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  opts: {
    dir: Direction;
    time: number;
    moving: boolean;
    invulnSec?: number;
    speedBoosted?: boolean;
    sneaky?: boolean;
    celebrating?: boolean;
    reducedMotion?: boolean;
  }
) {
  const {
    dir,
    time,
    moving,
    invulnSec = 0,
    speedBoosted = false,
    sneaky = false,
    celebrating = false,
    reducedMotion = false,
  } = opts;

  ctx.save();

  // Blink during invulnerability window
  if (invulnSec > 0 && Math.floor(invulnSec * 12) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  } else if (sneaky) {
    ctx.globalAlpha = 0.58;
  }

  const bob = reducedMotion
    ? 0
    : celebrating
      ? -Math.abs(Math.sin(time * 9)) * s * 0.16
      : moving
        ? -Math.abs(Math.sin(time * 14)) * s * 0.08
        : Math.sin(time * 3.6) * s * 0.03;

  // Ground shadow
  ctx.fillStyle = "rgba(23,36,59,0.2)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.34, s * 0.27, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, cy + bob);

  // Speed aura ring when Sugar Rush active
  if (speedBoosted) {
    ctx.strokeStyle = YELLOW;
    ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cheering arms on victory
  if (celebrating) {
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = Math.max(2.6, s * 0.08);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, s * 0.02);
    ctx.lineTo(-s * 0.42, -s * 0.26);
    ctx.moveTo(s * 0.28, s * 0.02);
    ctx.lineTo(s * 0.42, -s * 0.26);
    ctx.stroke();
  }

  // Cute beanie/bandana crown accent in tangerine
  ctx.fillStyle = ORANGE;
  roundRect(ctx, -s * 0.34, -s * 0.34, s * 0.68, s * 0.66, s * 0.28);
  ctx.fill();
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(2, s * 0.065);
  ctx.stroke();

  // Cream face opening
  ctx.fillStyle = CREAM;
  roundRect(ctx, -s * 0.25, -s * 0.2, s * 0.5, s * 0.42, s * 0.18);
  ctx.fill();
  ctx.stroke();

  // Tiny mischievous bandit leaf/tuft on top
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.arc(0, -s * 0.35, s * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye direction offset
  const ex = dir === "left" ? -s * 0.045 : dir === "right" ? s * 0.045 : 0;
  const ey = dir === "up" ? -s * 0.04 : dir === "down" ? s * 0.025 : 0;
  const blinking = !reducedMotion && Math.sin(time * 1.9) > 0.96 && !celebrating;

  ctx.fillStyle = NAVY;
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(1.8, s * 0.055);
  ctx.lineCap = "round";

  if (blinking || celebrating) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.14 + ex, -s * 0.02 + ey);
    ctx.lineTo(-s * 0.08 + ex, -s * 0.06 + ey);
    ctx.lineTo(-s * 0.03 + ex, -s * 0.02 + ey);
    ctx.moveTo(s * 0.03 + ex, -s * 0.02 + ey);
    ctx.lineTo(s * 0.08 + ex, -s * 0.06 + ey);
    ctx.lineTo(s * 0.14 + ex, -s * 0.02 + ey);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-s * 0.095 + ex, -s * 0.02 + ey, s * 0.05, 0, Math.PI * 2);
    ctx.arc(s * 0.095 + ex, -s * 0.02 + ey, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheeky smile or surprised mouth when hurt
  ctx.beginPath();
  if (invulnSec > 0.8) {
    ctx.arc(ex, s * 0.11 + ey, s * 0.045, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.arc(ex, s * 0.07 + ey, s * 0.08, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawEnemyCharacter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  opts: {
    kind: EnemyKind;
    time: number;
    wobblePhase: number;
    frozen: boolean;
    chasing: boolean;
    reducedMotion?: boolean;
  }
) {
  const { kind, time, wobblePhase, frozen, chasing, reducedMotion = false } = opts;
  ctx.save();

  const wobble =
    frozen || reducedMotion ? 0 : Math.sin(time * 7 + wobblePhase) * s * 0.06;

  // Shadow
  ctx.fillStyle = "rgba(23,36,59,0.18)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.34, s * 0.26, s * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, cy + wobble);
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (kind === "cupcake") {
    // Plum cupcake wrapper
    ctx.fillStyle = frozen ? SKY : PLUM;
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, s * 0.02);
    ctx.lineTo(s * 0.26, s * 0.02);
    ctx.lineTo(s * 0.19, s * 0.3);
    ctx.lineTo(-s * 0.19, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream frosting swirl
    ctx.fillStyle = frozen ? "#DCEFFF" : CREAM;
    ctx.beginPath();
    ctx.arc(-s * 0.12, -s * 0.02, s * 0.16, 0, Math.PI * 2);
    ctx.arc(s * 0.12, -s * 0.02, s * 0.16, 0, Math.PI * 2);
    ctx.arc(0, -s * 0.14, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cherry on top
    ctx.fillStyle = frozen ? BLUE : ORANGE;
    ctx.beginPath();
    ctx.arc(0, -s * 0.31, s * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Grumpy V-brows & eyes
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, -s * 0.12);
    ctx.lineTo(-s * 0.04, -s * 0.06);
    ctx.moveTo(s * 0.15, -s * 0.12);
    ctx.lineTo(s * 0.04, -s * 0.06);
    ctx.stroke();

    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.02, s * 0.04, 0, Math.PI * 2);
    ctx.arc(s * 0.08, -s * 0.02, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "jelly") {
    // Sleepy jelly dome
    ctx.fillStyle = frozen ? "#CFEAFF" : SKY;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.26);
    ctx.quadraticCurveTo(-s * 0.32, -s * 0.28, 0, -s * 0.28);
    ctx.quadraticCurveTo(s * 0.32, -s * 0.28, s * 0.3, s * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gloss highlight
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.ellipse(-s * 0.1, -s * 0.12, s * 0.06, s * 0.1, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Sleepy half-lidded eyes
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, s * 0.02);
    ctx.lineTo(-s * 0.05, s * 0.02);
    ctx.moveTo(s * 0.05, s * 0.02);
    ctx.lineTo(s * 0.16, s * 0.02);
    ctx.stroke();

    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.arc(-s * 0.1, s * 0.05, s * 0.035, 0, Math.PI * 2);
    ctx.arc(s * 0.1, s * 0.05, s * 0.035, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Dramatic pudding creature
    ctx.fillStyle = frozen ? "#CFEAFF" : YELLOW;
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, s * 0.26);
    ctx.lineTo(-s * 0.2, -s * 0.18);
    ctx.lineTo(s * 0.2, -s * 0.18);
    ctx.lineTo(s * 0.28, s * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Caramel cap
    ctx.fillStyle = frozen ? BLUE : CARAMEL;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.08);
    ctx.quadraticCurveTo(-s * 0.22, -s * 0.3, 0, -s * 0.3);
    ctx.quadraticCurveTo(s * 0.22, -s * 0.3, s * 0.22, -s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dramatic eyes
    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.arc(-s * 0.09, s * 0.04, s * 0.045, 0, Math.PI * 2);
    ctx.arc(s * 0.09, s * 0.04, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.12, s * 0.17);
    ctx.lineTo(s * 0.12, s * 0.15);
    ctx.stroke();

    // Alert "!" badge when actively chasing player
    if (chasing && !frozen) {
      ctx.fillStyle = ORANGE;
      ctx.beginPath();
      ctx.arc(s * 0.24, -s * 0.3, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CREAM;
      ctx.font = `900 ${Math.max(10, s * 0.22)}px Sora, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", s * 0.24, -s * 0.29);
    }
  }

  // Ice sparkle when frozen
  if (frozen) {
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = Math.max(1.5, s * 0.045);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.38, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RenderState
) {
  const { level, tileSize: s, offsetX, offsetY, shakeX, shakeY, time } = state;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = level.theme.bgTint;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(offsetX + shakeX, offsetY + shakeY);

  const rows = level.grid.length;
  const cols = level.grid[0].length;

  // Board outer drop shadow frame
  ctx.fillStyle = "rgba(23,36,59,0.14)";
  roundRect(ctx, -4, 4, cols * s + 8, rows * s + 4, 14);
  ctx.fill();

  // Floor pass first
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      drawFloorTile(ctx, c * s, r * s, s, level, c, r);
    }
  }

  // Walls pass
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (level.grid[r][c] === "#") {
        drawWallTile(ctx, c * s, r * s, s, level, c, r);
      }
    }
  }

  // Exit gate
  drawExitGate(
    ctx,
    (state.exit.col + 0.5) * s,
    (state.exit.row + 0.5) * s,
    s,
    state.exit.unlocked,
    time,
    state.exit.unlockPulse
  );

  // Required treats
  for (const t of state.treats) {
    if (t.collected) continue;
    drawTreat(
      ctx,
      (t.col + 0.5) * s,
      (t.row + 0.5) * s,
      s,
      time,
      t.bobOffset,
      state.reducedMotion
    );
  }

  // Optional bonuses
  for (const b of state.bonuses) {
    if (b.collected) continue;
    drawBonus(
      ctx,
      (b.col + 0.5) * s,
      (b.row + 0.5) * s,
      s,
      b.kind as BonusKind,
      time,
      b.bobOffset,
      state.reducedMotion
    );
  }

  // Power-ups
  for (const p of state.powerUps) {
    if (p.collected) continue;
    drawPowerUp(
      ctx,
      (p.col + 0.5) * s,
      (p.row + 0.5) * s,
      s,
      p.kind as PowerUpKind,
      time,
      state.reducedMotion
    );
  }

  // Enemies
  for (const e of state.enemies) {
    drawEnemyCharacter(ctx, (e.x + 0.5) * s, (e.y + 0.5) * s, s, {
      kind: e.kind,
      time,
      wobblePhase: e.wobblePhase,
      frozen: state.enemiesFrozen,
      chasing: e.chasing,
      reducedMotion: state.reducedMotion,
    });
  }

  // Player mascot
  drawPlayerMascot(
    ctx,
    (state.player.x + 0.5) * s + state.player.bumpX,
    (state.player.y + 0.5) * s + state.player.bumpY,
    s,
    {
      dir: state.player.dir,
      time,
      moving: state.player.moving,
      invulnSec: state.player.invulnSec,
      speedBoosted: state.player.speedBoosted,
      sneaky: state.player.sneaky,
      celebrating: state.player.celebrating,
      reducedMotion: state.reducedMotion,
    }
  );

  // Particles
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.translate(pt.x, pt.y);
    if (pt.shape === "star") {
      drawStar(ctx, 0, 0, pt.size, pt.size * 0.45, 4, time * 4);
      ctx.fill();
    } else if (pt.shape === "rect") {
      ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.7);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating score / power-up text popups
  for (const ft of state.floatingTexts) {
    const alpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${Math.max(12, s * 0.36)}px Sora, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = 3.5;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
}
