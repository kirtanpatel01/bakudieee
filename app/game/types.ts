export type GamePhase =
  | "intro"
  | "playing"
  | "paused"
  | "level-complete"
  | "level-failed"
  | "victory";

export type Direction = "up" | "down" | "left" | "right";

export type EnemyKind = "cupcake" | "jelly" | "pudding";

export type PowerUpKind = "freeze" | "rush" | "sneaky";

export type BonusKind = "donut" | "cookie" | "cake";

export interface GridPos {
  col: number;
  row: number;
}

export interface EnemySpawn {
  id: string;
  kind: EnemyKind;
  patrol: GridPos[];
  /** Tiles per second. */
  speed: number;
  /** If > 0, chases player via BFS when within this tile distance. */
  chaseRange?: number;
}

export interface PowerUpSpawn {
  id: string;
  kind: PowerUpKind;
  pos: GridPos;
  durationSec: number;
}

export interface BonusSpawn {
  id: string;
  kind: BonusKind;
  pos: GridPos;
  points: number;
}

export interface LevelTheme {
  floorA: string;
  floorB: string;
  wallTop: string;
  wallSide: string;
  accent: string;
  bgTint: string;
}

export interface LevelDefinition {
  index: number;
  number: number;
  name: string;
  timeLimitSec: number;
  hint?: string;
  /**
   * Legend:
   * '#' = wall
   * '.' = floor
   * 'S' = player spawn
   * 'E' = exit gate (locked until all required treats collected)
   * '*' = required shiny treat
   */
  grid: string[];
  theme: LevelTheme;
  enemies: EnemySpawn[];
  powerUps: PowerUpSpawn[];
  bonuses: BonusSpawn[];
  /** Score thresholds for 2 and 3 stars (1 star awarded for completing). */
  starThresholds: {
    two: number;
    three: number;
  };
}

export interface ActivePowerUp {
  kind: PowerUpKind;
  remainingSec: number;
  durationSec: number;
}

export interface LevelResult {
  levelNumber: number;
  levelName: string;
  score: number;
  timeBonus: number;
  heartBonus: number;
  heartsLeft: number;
  timeLeftSec: number;
  stars: 1 | 2 | 3;
}

export interface GameSummary {
  totalScore: number;
  totalStars: number;
  maxStars: number;
  completedLevels: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  levelIndex: number;
  levelNumber: number;
  levelName: string;
  totalLevels: number;
  treatsCollected: number;
  treatsRequired: number;
  exitUnlocked: boolean;
  hearts: number;
  maxHearts: number;
  score: number;
  totalScore: number;
  timeLeftSec: number;
  activePowerUps: ActivePowerUp[];
  muted: boolean;
  hintText: string | null;
  lastLevelResult: LevelResult | null;
  levelStars: number[];
  failReason: "caught" | "timeout" | null;
}
