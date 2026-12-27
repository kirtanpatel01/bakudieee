import { gameAudio } from "./audio";
import { GAME_LEVELS } from "./levels";
import {
  renderGameFrame,
  type FloatingText,
  type Particle,
} from "./renderer";
import { loadGamePrefs, saveGamePrefs } from "./storage";
import type {
  ActivePowerUp,
  BonusKind,
  Direction,
  EnemyKind,
  GamePhase,
  GameSummary,
  GridPos,
  HudSnapshot,
  LevelDefinition,
  LevelResult,
  PowerUpKind,
} from "./types";

interface EnemyRuntime {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  targetCol: number;
  targetRow: number;
  dir: Direction;
  patrol: GridPos[];
  patrolIdx: number;
  speed: number;
  chaseRange: number;
  chasing: boolean;
  wobblePhase: number;
}

interface CollectibleRuntime {
  id: string;
  col: number;
  row: number;
  kind: "treat" | BonusKind | PowerUpKind;
  points: number;
  durationSec?: number;
  collected: boolean;
  bobOffset: number;
}

const DIR_DELTA: Record<Direction, { dc: number; dr: number }> = {
  up: { dc: 0, dr: -1 },
  down: { dc: 0, dr: 1 },
  left: { dc: -1, dr: 0 },
  right: { dc: 1, dr: 0 },
};

const MAX_HEARTS = 3;
const BASE_PLAYER_SPEED = 5.4; // tiles per second
const RUSH_SPEED_MULTIPLIER = 1.55;
const INVULN_DURATION = 1.45; // seconds
const TREAT_POINTS = 100;
const POWERUP_POINTS = 50;

/** Returns the next single walkable grid step from (sc,sr) toward (tc,tr) using BFS. */
function bfsNextStep(
  grid: string[],
  sc: number,
  sr: number,
  tc: number,
  tr: number
): GridPos | null {
  if (sc === tc && sr === tr) return null;
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = new Uint8Array(rows * cols);
  const parent = new Int16Array(rows * cols).fill(-1);
  const queue: number[] = [];

  const startIdx = sr * cols + sc;
  const targetIdx = tr * cols + tc;
  visited[startIdx] = 1;
  queue.push(startIdx);

  let found = false;
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === targetIdx) {
      found = true;
      break;
    }
    const r = Math.floor(cur / cols);
    const c = cur % cols;
    const neighbors = [
      [c + 1, r],
      [c - 1, r],
      [c, r + 1],
      [c, r - 1],
    ];
    for (const [nc, nr] of neighbors) {
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc] === "#") continue;
      const ni = nr * cols + nc;
      if (!visited[ni]) {
        visited[ni] = 1;
        parent[ni] = cur;
        queue.push(ni);
      }
    }
  }

  if (!found) return null;

  let step = targetIdx;
  while (parent[step] !== -1 && parent[step] !== startIdx) {
    step = parent[step];
  }
  return {
    col: step % cols,
    row: Math.floor(step / cols),
  };
}

export class PookieHeistEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudChange: (snapshot: HudSnapshot) => void;
  private onVictoryReady?: (summary: GameSummary) => void;
  private reducedMotion: boolean;

  private rafId: number | null = null;
  private lastTimestamp: number | null = null;
  private elapsedTime = 0;

  private width = 320;
  private height = 320;
  private tileSize = 28;
  private offsetX = 0;
  private offsetY = 0;

  private phase: GamePhase = "intro";
  private levelIndex = 0;
  private level: LevelDefinition = GAME_LEVELS[0];
  private levelStars: number[] = [0, 0, 0];
  private totalScore = 0;
  private levelScore = 0;
  private hearts = MAX_HEARTS;
  private timeLeftSec = GAME_LEVELS[0].timeLimitSec;
  private muted = false;
  private hintVisible = false;
  private lastLevelResult: LevelResult | null = null;
  private failReason: "caught" | "timeout" | null = null;

  // Player runtime state
  private spawnPos: GridPos = { col: 1, row: 1 };
  private exitPos: GridPos = { col: 9, row: 1 };
  private playerX = 1;
  private playerY = 1;
  private playerFromX = 1;
  private playerFromY = 1;
  private playerTargetX = 1;
  private playerTargetY = 1;
  private moveProgress = 1; // 1 = settled on tile
  private playerDir: Direction = "right";
  private bufferedDir: Direction | null = null;
  private invulnSec = 0;
  private bumpTimer = 0;
  private bumpDir: Direction = "right";

  // Active power-ups
  private powerUpTimers: Record<PowerUpKind, number> = {
    freeze: 0,
    rush: 0,
    sneaky: 0,
  };

  // Entities & juice
  private treats: CollectibleRuntime[] = [];
  private bonuses: CollectibleRuntime[] = [];
  private powerUps: CollectibleRuntime[] = [];
  private enemies: EnemyRuntime[] = [];
  private exitUnlocked = false;
  private unlockPulse = 0;
  private shakeTimer = 0;
  private shakeStrength = 0;
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  // Input tracking
  private heldKeys = new Set<Direction>();
  private swipeStart: { x: number; y: number; triggered: boolean } | null = null;
  private lastHudEmit = 0;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onHudChange: (snapshot: HudSnapshot) => void;
      onVictoryReady?: (summary: GameSummary) => void;
    }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize 2D canvas context");
    }
    this.ctx = ctx;
    this.onHudChange = callbacks.onHudChange;
    this.onVictoryReady = callbacks.onVictoryReady;

    const prefs = loadGamePrefs();
    this.muted = prefs.muted;
    gameAudio.setMuted(this.muted);

    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    this.loadLevel(0, false);
    this.bindEvents();
    this.resize();
    this.emitHud(true);
    this.startLoop();
  }

  private bindEvents() {
    window.addEventListener("keydown", this.handleKeyDown, { passive: false });
    window.addEventListener("keyup", this.handleKeyUp);
    this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerup", this.handlePointerUp);
    this.canvas.addEventListener("pointercancel", this.handlePointerUp);

    if (typeof ResizeObserver !== "undefined" && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas.parentElement);
    } else {
      window.addEventListener("resize", this.resize);
    }
  }

  destroy() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.canvas.removeEventListener("pointercancel", this.handlePointerUp);
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.resize);
  }

  private resize = () => {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(220, Math.floor(rect.width));
    const h = Math.max(220, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rows = this.level.grid.length;
    const cols = this.level.grid[0].length;
    const pad = 12;
    this.tileSize = Math.floor(
      Math.min((w - pad * 2) / cols, (h - pad * 2) / rows)
    );
    this.offsetX = Math.floor((w - cols * this.tileSize) / 2);
    this.offsetY = Math.floor((h - rows * this.tileSize) / 2);
  };

  // --- Public controls called by React UI ---

  startGame() {
    gameAudio.unlock();
    this.totalScore = 0;
    this.levelStars = [0, 0, 0];
    this.lastLevelResult = null;
    this.loadLevel(0, true);
    this.phase = "playing";
    this.emitHud(true);
  }

  resume() {
    if (this.phase === "paused") {
      gameAudio.unlock();
      this.phase = "playing";
      this.lastTimestamp = null;
      this.emitHud(true);
    }
  }

  pause() {
    if (this.phase === "playing") {
      this.phase = "paused";
      this.heldKeys.clear();
      this.emitHud(true);
    }
  }

  restartLevel() {
    gameAudio.unlock();
    this.loadLevel(this.levelIndex, false);
    this.phase = "playing";
    this.lastTimestamp = null;
    this.emitHud(true);
  }

  nextLevel() {
    gameAudio.unlock();
    if (this.levelIndex + 1 < GAME_LEVELS.length) {
      this.loadLevel(this.levelIndex + 1, false);
      this.phase = "playing";
      this.lastTimestamp = null;
      this.emitHud(true);
    }
  }

  toggleMute() {
    gameAudio.unlock();
    this.muted = !this.muted;
    gameAudio.setMuted(this.muted);
    const prefs = loadGamePrefs();
    saveGamePrefs({ ...prefs, muted: this.muted });
    this.emitHud(true);
  }

  inputDirection(dir: Direction) {
    gameAudio.unlock();
    if (this.phase !== "playing") return;
    this.hintVisible = false;
    this.bufferedDir = dir;
    if (this.moveProgress >= 1) {
      this.tryStartMove(dir);
    }
  }

  // --- Event listeners ---

  private mapKey(key: string): Direction | null {
    switch (key) {
      case "ArrowUp":
      case "w":
      case "W":
        return "up";
      case "ArrowDown":
      case "s":
      case "S":
        return "down";
      case "ArrowLeft":
      case "a":
      case "A":
        return "left";
      case "ArrowRight":
      case "d":
      case "D":
        return "right";
      default:
        return null;
    }
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const dir = this.mapKey(e.key);
    if (!dir) {
      if (e.key === "Escape" && this.phase === "playing") {
        e.preventDefault();
        this.pause();
      } else if (e.key === "Escape" && this.phase === "paused") {
        e.preventDefault();
        this.resume();
      }
      return;
    }

    if (this.phase !== "playing") return;
    e.preventDefault();
    this.heldKeys.add(dir);
    this.inputDirection(dir);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    const dir = this.mapKey(e.key);
    if (dir) {
      this.heldKeys.delete(dir);
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    gameAudio.unlock();
    if (this.phase !== "playing") return;
    this.swipeStart = { x: e.clientX, y: e.clientY, triggered: false };
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.swipeStart || this.swipeStart.triggered || this.phase !== "playing") {
      return;
    }
    const dx = e.clientX - this.swipeStart.x;
    const dy = e.clientY - this.swipeStart.y;
    const threshold = 18;
    if (Math.hypot(dx, dy) < threshold) return;

    this.swipeStart.triggered = true;
    const dir: Direction =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? "right"
          : "left"
        : dy > 0
          ? "down"
          : "up";
    this.inputDirection(dir);
  };

  private handlePointerUp = () => {
    this.swipeStart = null;
  };

  // --- Level loading ---

  private loadLevel(index: number, showHint: boolean) {
    this.levelIndex = index;
    this.level = GAME_LEVELS[index];
    this.levelScore = 0;
    this.hearts = MAX_HEARTS;
    this.timeLeftSec = this.level.timeLimitSec;
    this.failReason = null;
    this.hintVisible = showHint && Boolean(this.level.hint);
    this.exitUnlocked = false;
    this.unlockPulse = 0;
    this.invulnSec = 0;
    this.bumpTimer = 0;
    this.bufferedDir = null;
    this.heldKeys.clear();
    this.powerUpTimers = { freeze: 0, rush: 0, sneaky: 0 };
    this.particles = [];
    this.floatingTexts = [];

    this.treats = [];
    let treatCounter = 0;
    const grid = this.level.grid;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r][c];
        if (ch === "S") {
          this.spawnPos = { col: c, row: r };
        } else if (ch === "E") {
          this.exitPos = { col: c, row: r };
        } else if (ch === "*") {
          treatCounter++;
          this.treats.push({
            id: `t-${treatCounter}`,
            col: c,
            row: r,
            kind: "treat",
            points: TREAT_POINTS,
            collected: false,
            bobOffset: treatCounter * 0.7,
          });
        }
      }
    }

    this.bonuses = this.level.bonuses.map((b, i) => ({
      id: b.id,
      col: b.pos.col,
      row: b.pos.row,
      kind: b.kind,
      points: b.points,
      collected: false,
      bobOffset: i * 1.1,
    }));

    this.powerUps = this.level.powerUps.map((p, i) => ({
      id: p.id,
      col: p.pos.col,
      row: p.pos.row,
      kind: p.kind,
      points: POWERUP_POINTS,
      durationSec: p.durationSec,
      collected: false,
      bobOffset: i * 1.3,
    }));

    this.enemies = this.level.enemies.map((e, i) => {
      const start = e.patrol[0];
      return {
        id: e.id,
        kind: e.kind,
        x: start.col,
        y: start.row,
        targetCol: start.col,
        targetRow: start.row,
        dir: "right",
        patrol: e.patrol,
        patrolIdx: 1 % e.patrol.length,
        speed: e.speed,
        chaseRange: e.chaseRange ?? 0,
        chasing: false,
        wobblePhase: i * 1.7,
      };
    });

    this.playerX = this.spawnPos.col;
    this.playerY = this.spawnPos.row;
    this.playerFromX = this.spawnPos.col;
    this.playerFromY = this.spawnPos.row;
    this.playerTargetX = this.spawnPos.col;
    this.playerTargetY = this.spawnPos.row;
    this.moveProgress = 1;
    this.playerDir = "right";

    this.resize();
  }

  // --- Simulation loop ---

  private startLoop() {
    const tick = (now: number) => {
      if (this.lastTimestamp === null) {
        this.lastTimestamp = now;
      }
      const dt = Math.min((now - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = now;

      if (this.phase === "playing") {
        this.elapsedTime += dt;
        this.update(dt);
      } else if (this.phase !== "paused") {
        this.elapsedTime += dt;
        this.updateParticles(dt);
      }

      this.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private update(dt: number) {
    // Level timer
    this.timeLeftSec = Math.max(0, this.timeLeftSec - dt);
    if (this.timeLeftSec <= 0) {
      this.failLevel("timeout");
      return;
    }

    // Power-up timers
    for (const k of ["freeze", "rush", "sneaky"] as PowerUpKind[]) {
      if (this.powerUpTimers[k] > 0) {
        this.powerUpTimers[k] = Math.max(0, this.powerUpTimers[k] - dt);
      }
    }

    if (this.invulnSec > 0) this.invulnSec = Math.max(0, this.invulnSec - dt);
    if (this.bumpTimer > 0) this.bumpTimer = Math.max(0, this.bumpTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.unlockPulse > 0) this.unlockPulse = Math.max(0, this.unlockPulse - dt * 1.4);

    // Player tile interpolation
    const playerSpeed =
      BASE_PLAYER_SPEED * (this.powerUpTimers.rush > 0 ? RUSH_SPEED_MULTIPLIER : 1);

    if (this.moveProgress < 1) {
      this.moveProgress = Math.min(1, this.moveProgress + playerSpeed * dt);
      this.playerX =
        this.playerFromX + (this.playerTargetX - this.playerFromX) * this.moveProgress;
      this.playerY =
        this.playerFromY + (this.playerTargetY - this.playerFromY) * this.moveProgress;

      if (this.moveProgress >= 1) {
        this.onEnterTile(this.playerTargetX, this.playerTargetY);
        if (this.phase !== "playing") return;

        // Continue moving smoothly if a direction is buffered or held
        const nextDir = this.bufferedDir ?? this.getActiveHeldDir();
        this.bufferedDir = null;
        if (nextDir) {
          this.tryStartMove(nextDir);
        }
      }
    } else {
      const nextDir = this.bufferedDir ?? this.getActiveHeldDir();
      this.bufferedDir = null;
      if (nextDir) {
        this.tryStartMove(nextDir);
      }
    }

    // Update enemies (completely frozen when Freeze Pop is active)
    const enemiesFrozen = this.powerUpTimers.freeze > 0;
    if (!enemiesFrozen) {
      this.updateEnemies(dt);
    }

    // Check enemy collisions
    if (!enemiesFrozen && this.invulnSec <= 0 && this.powerUpTimers.sneaky <= 0) {
      for (const e of this.enemies) {
        const dist = Math.hypot(e.x - this.playerX, e.y - this.playerY);
        if (dist < 0.56) {
          this.takeDamage();
          if (this.phase !== "playing") return;
          break;
        }
      }
    }

    this.updateParticles(dt);

    // Throttled HUD updates (~6x per second for timer/power-up bars)
    const nowMs = performance.now();
    if (nowMs - this.lastHudEmit > 160) {
      this.emitHud(false);
    }
  }

  private getActiveHeldDir(): Direction | null {
    if (this.heldKeys.size === 0) return null;
    const arr = Array.from(this.heldKeys);
    return arr[arr.length - 1];
  }

  private tryStartMove(dir: Direction) {
    this.playerDir = dir;
    const { dc, dr } = DIR_DELTA[dir];
    const nc = Math.round(this.playerX) + dc;
    const nr = Math.round(this.playerY) + dr;

    if (
      nr < 0 ||
      nr >= this.level.grid.length ||
      nc < 0 ||
      nc >= this.level.grid[0].length ||
      this.level.grid[nr][nc] === "#"
    ) {
      this.bumpDir = dir;
      this.bumpTimer = 0.14;
      gameAudio.wallBump();
      return;
    }

    this.playerFromX = Math.round(this.playerX);
    this.playerFromY = Math.round(this.playerY);
    this.playerTargetX = nc;
    this.playerTargetY = nr;
    this.moveProgress = 0;
  }

  private onEnterTile(col: number, row: number) {
    // Check required treats
    for (const t of this.treats) {
      if (!t.collected && t.col === col && t.row === row) {
        t.collected = true;
        this.levelScore += t.points;
        this.spawnBurst(col, row, "#F4C84A", 10, "star");
        this.spawnText(col, row, `+${t.points}`, "#F4C84A");
        gameAudio.collectTreat();

        if (!this.exitUnlocked && this.treats.every((item) => item.collected)) {
          this.exitUnlocked = true;
          this.unlockPulse = 1;
          this.triggerShake(0.22, 4);
          this.spawnText(this.exitPos.col, this.exitPos.row, "OPEN!", "#58B584");
          gameAudio.unlockGate();
        }
        this.emitHud(true);
      }
    }

    // Check optional bonuses
    for (const b of this.bonuses) {
      if (!b.collected && b.col === col && b.row === row) {
        b.collected = true;
        this.levelScore += b.points;
        this.spawnBurst(col, row, "#FF795E", 12, "circle");
        this.spawnText(col, row, `+${b.points}`, "#FF795E");
        gameAudio.collectBonus();
        this.emitHud(true);
      }
    }

    // Check power-ups
    for (const p of this.powerUps) {
      if (!p.collected && p.col === col && p.row === row) {
        p.collected = true;
        this.levelScore += p.points;
        const kind = p.kind as PowerUpKind;
        this.powerUpTimers[kind] = p.durationSec ?? 4.5;
        const color =
          kind === "freeze" ? "#55B9D6" : kind === "rush" ? "#F4C84A" : "#58B584";
        const label =
          kind === "freeze" ? "FROZEN!" : kind === "rush" ? "SPEED!" : "SNEAKY!";
        this.spawnBurst(col, row, color, 14, "star");
        this.spawnText(col, row, label, color);
        gameAudio.powerUp();
        this.emitHud(true);
      }
    }

    // Check exit gate
    if (this.exitUnlocked && col === this.exitPos.col && row === this.exitPos.row) {
      this.completeLevel();
    }
  }

  private updateEnemies(dt: number) {
    const pCol = Math.round(this.playerX);
    const pRow = Math.round(this.playerY);
    const playerHidden = this.powerUpTimers.sneaky > 0;

    for (const e of this.enemies) {
      const distToPlayer = Math.hypot(e.x - this.playerX, e.y - this.playerY);
      e.chasing = !playerHidden && e.chaseRange > 0 && distToPlayer <= e.chaseRange;

      const dx = e.targetCol - e.x;
      const dy = e.targetRow - e.y;
      const distToTarget = Math.hypot(dx, dy);

      if (distToTarget < 0.04) {
        e.x = e.targetCol;
        e.y = e.targetRow;
        const curCol = Math.round(e.x);
        const curRow = Math.round(e.y);

        let goal: GridPos;
        if (e.chasing) {
          goal = { col: pCol, row: pRow };
        } else {
          goal = e.patrol[e.patrolIdx];
          if (curCol === goal.col && curRow === goal.row) {
            e.patrolIdx = (e.patrolIdx + 1) % e.patrol.length;
            goal = e.patrol[e.patrolIdx];
          }
        }

        const nextStep = bfsNextStep(
          this.level.grid,
          curCol,
          curRow,
          goal.col,
          goal.row
        );
        if (nextStep) {
          e.targetCol = nextStep.col;
          e.targetRow = nextStep.row;
          if (nextStep.col > curCol) e.dir = "right";
          else if (nextStep.col < curCol) e.dir = "left";
          else if (nextStep.row > curRow) e.dir = "down";
          else if (nextStep.row < curRow) e.dir = "up";
        }
      } else {
        const moveSpeed = e.speed * (e.chasing ? 1.12 : 1);
        const step = Math.min(distToTarget, moveSpeed * dt);
        e.x += (dx / distToTarget) * step;
        e.y += (dy / distToTarget) * step;
      }
    }
  }

  private takeDamage() {
    this.hearts -= 1;
    this.invulnSec = INVULN_DURATION;
    this.triggerShake(0.28, 7);
    this.spawnBurst(this.playerX, this.playerY, "#FF795E", 14, "rect");
    this.spawnText(this.playerX, this.playerY, "BONK!", "#FF795E");
    gameAudio.damage();

    if (this.hearts <= 0) {
      this.failLevel("caught");
      return;
    }
    this.emitHud(true);
  }

  private completeLevel() {
    const timeBonus = Math.round(this.timeLeftSec) * 6;
    const heartBonus = this.hearts * 180;
    const finalLevelScore = this.levelScore + timeBonus + heartBonus;

    let stars: 1 | 2 | 3 = 1;
    if (finalLevelScore >= this.level.starThresholds.three) stars = 3;
    else if (finalLevelScore >= this.level.starThresholds.two) stars = 2;

    this.totalScore += finalLevelScore;
    this.levelStars[this.levelIndex] = Math.max(
      this.levelStars[this.levelIndex],
      stars
    );

    this.lastLevelResult = {
      levelNumber: this.level.number,
      levelName: this.level.name,
      score: finalLevelScore,
      timeBonus,
      heartBonus,
      heartsLeft: this.hearts,
      timeLeftSec: Math.round(this.timeLeftSec),
      stars,
    };

    this.spawnBurst(this.playerX, this.playerY, "#F4C84A", 20, "star");
    this.spawnBurst(this.playerX, this.playerY, "#3978E8", 12, "rect");

    const isFinalLevel = this.levelIndex === GAME_LEVELS.length - 1;
    if (isFinalLevel) {
      this.phase = "victory";
      gameAudio.victory();
      const totalStars = this.levelStars.reduce((a, b) => a + b, 0);
      const prefs = loadGamePrefs();
      saveGamePrefs({
        muted: this.muted,
        bestScore: Math.max(prefs.bestScore, this.totalScore),
        bestStars: Math.max(prefs.bestStars, totalStars),
      });
      this.onVictoryReady?.({
        totalScore: this.totalScore,
        totalStars,
        maxStars: GAME_LEVELS.length * 3,
        completedLevels: GAME_LEVELS.length,
      });
    } else {
      this.phase = "level-complete";
      gameAudio.levelComplete();
    }

    this.emitHud(true);
  }

  private failLevel(reason: "caught" | "timeout") {
    this.failReason = reason;
    this.phase = "level-failed";
    this.heldKeys.clear();
    gameAudio.fail();
    this.emitHud(true);
  }

  private triggerShake(durationSec: number, strengthPx: number) {
    if (this.reducedMotion) return;
    this.shakeTimer = durationSec;
    this.shakeStrength = strengthPx;
  }

  private spawnBurst(
    col: number,
    row: number,
    color: string,
    count: number,
    shape: Particle["shape"]
  ) {
    if (this.reducedMotion) return;
    const cx = (col + 0.5) * this.tileSize;
    const cy = (row + 0.5) * this.tileSize;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 45 + Math.random() * 85;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life: 0.48 + Math.random() * 0.2,
        maxLife: 0.65,
        size: 4 + Math.random() * 4,
        color,
        shape,
      });
    }
  }

  private spawnText(col: number, row: number, text: string, color: string) {
    this.floatingTexts.push({
      x: (col + 0.5) * this.tileSize,
      y: (row + 0.2) * this.tileSize,
      vy: -38,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
      }
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      } else {
        ft.y += ft.vy * dt;
      }
    }
  }

  private render() {
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0 && !this.reducedMotion) {
      shakeX = (Math.random() - 0.5) * 2 * this.shakeStrength;
      shakeY = (Math.random() - 0.5) * 2 * this.shakeStrength;
    }

    let bumpX = 0;
    let bumpY = 0;
    if (this.bumpTimer > 0) {
      const amt = (this.bumpTimer / 0.14) * this.tileSize * 0.14;
      const { dc, dr } = DIR_DELTA[this.bumpDir];
      bumpX = dc * amt;
      bumpY = dr * amt;
    }

    renderGameFrame(this.ctx, this.width, this.height, {
      level: this.level,
      time: this.elapsedTime,
      tileSize: this.tileSize,
      offsetX: this.offsetX,
      offsetY: this.offsetY,
      shakeX,
      shakeY,
      player: {
        x: this.playerX,
        y: this.playerY,
        dir: this.playerDir,
        moving: this.moveProgress < 1,
        invulnSec: this.invulnSec,
        bumpX,
        bumpY,
        speedBoosted: this.powerUpTimers.rush > 0,
        sneaky: this.powerUpTimers.sneaky > 0,
        celebrating: this.phase === "level-complete" || this.phase === "victory",
      },
      enemies: this.enemies,
      enemiesFrozen: this.powerUpTimers.freeze > 0,
      treats: this.treats,
      bonuses: this.bonuses,
      powerUps: this.powerUps,
      exit: {
        col: this.exitPos.col,
        row: this.exitPos.row,
        unlocked: this.exitUnlocked,
        unlockPulse: this.unlockPulse,
      },
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      reducedMotion: this.reducedMotion,
    });
  }

  private emitHud(force: boolean) {
    if (!force && performance.now() - this.lastHudEmit < 140) return;
    this.lastHudEmit = performance.now();

    const activePowerUps: ActivePowerUp[] = [];
    for (const kind of ["freeze", "rush", "sneaky"] as PowerUpKind[]) {
      if (this.powerUpTimers[kind] > 0) {
        const def = this.level.powerUps.find((p) => p.kind === kind);
        activePowerUps.push({
          kind,
          remainingSec: this.powerUpTimers[kind],
          durationSec: def?.durationSec ?? 4.5,
        });
      }
    }

    this.onHudChange({
      phase: this.phase,
      levelIndex: this.levelIndex,
      levelNumber: this.level.number,
      levelName: this.level.name,
      totalLevels: GAME_LEVELS.length,
      treatsCollected: this.treats.filter((t) => t.collected).length,
      treatsRequired: this.treats.length,
      exitUnlocked: this.exitUnlocked,
      hearts: this.hearts,
      maxHearts: MAX_HEARTS,
      score: this.levelScore,
      totalScore: this.totalScore,
      timeLeftSec: Math.ceil(this.timeLeftSec),
      activePowerUps,
      muted: this.muted,
      hintText: this.hintVisible && this.level.hint ? this.level.hint : null,
      lastLevelResult: this.lastLevelResult,
      levelStars: [...this.levelStars],
      failReason: this.failReason,
    });
  }
}
