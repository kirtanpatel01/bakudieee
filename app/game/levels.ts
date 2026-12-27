import type { LevelDefinition } from "./types";

/**
 * Three handcrafted, deterministic arcade maze levels for The Great Pookie Heist.
 * Each grid has verified walkable loops, reachable treats, fair enemy patrol routes,
 * and distinct palette identity compatible with the warm vanilla/navy aesthetic.
 */
export const GAME_LEVELS: LevelDefinition[] = [
  // =========================================================================
  // LEVEL 1 — Sugar Rush Garden (11 x 11)
  // Friendly loops, 1 slow Grumpy Cupcake Guard, 6 required treats, 2 cookies
  // =========================================================================
  {
    index: 0,
    number: 1,
    name: "Sugar Rush Garden",
    timeLimitSec: 90,
    hint: "Swipe to sneak around. Collect all the shiny treats to unlock the gate.",
    grid: [
      "###########",
      "#S..*...#E#",
      "#.#.###.#.#",
      "#.#.....#.#",
      "#*###.#.#.#",
      "#...#.#...#",
      "#.#.#.###.#",
      "#.#.*...*.#",
      "#.#.###.#.#",
      "#*......*.#",
      "###########",
    ],
    theme: {
      floorA: "#FFF6DE",
      floorB: "#F8ECC9",
      wallTop: "#5CA87E",
      wallSide: "#3E7B59",
      accent: "#3978E8",
      bgTint: "#EAF5EC",
    },
    enemies: [
      {
        id: "l1-cupcake",
        kind: "cupcake",
        speed: 1.55,
        patrol: [
          { col: 7, row: 3 },
          { col: 7, row: 5 },
          { col: 9, row: 5 },
          { col: 9, row: 7 },
          { col: 9, row: 9 },
          { col: 5, row: 9 },
          { col: 3, row: 9 },
          { col: 3, row: 7 },
          { col: 5, row: 7 },
          { col: 5, row: 3 },
        ],
      },
    ],
    powerUps: [
      {
        id: "l1-rush",
        kind: "rush",
        pos: { col: 1, row: 7 },
        durationSec: 5,
      },
    ],
    bonuses: [
      { id: "l1-b1", kind: "cookie", pos: { col: 7, row: 1 }, points: 150 },
      { id: "l1-b2", kind: "cookie", pos: { col: 3, row: 5 }, points: 150 },
    ],
    starThresholds: {
      two: 1100,
      three: 1450,
    },
  },

  // =========================================================================
  // LEVEL 2 — Cookie Crypt (13 x 13)
  // Loops + narrower crypt corridors, 2 enemies, 8 treats, Freeze Pop detour
  // =========================================================================
  {
    index: 1,
    number: 2,
    name: "Cookie Crypt",
    timeLimitSec: 110,
    grid: [
      "#############",
      "#S..*...#..E#",
      "#.#.###.#.#.#",
      "#.#.#...#.#.#",
      "#*#.#.#.#*#.#",
      "#.....#.....#",
      "###.#.###.###",
      "#*..#...#..*#",
      "#.#.###.#.#.#",
      "#.#...*...#.#",
      "#.##.###.##.#",
      "#*....#....*#",
      "#############",
    ],
    theme: {
      floorA: "#F7EDCE",
      floorB: "#EDE0BC",
      wallTop: "#627396",
      wallSide: "#414D6A",
      accent: "#55B9D6",
      bgTint: "#E8ECF4",
    },
    enemies: [
      {
        id: "l2-cupcake",
        kind: "cupcake",
        speed: 1.85,
        patrol: [
          { col: 7, row: 5 },
          { col: 11, row: 5 },
          { col: 9, row: 5 },
          { col: 9, row: 3 },
          { col: 9, row: 1 },
          { col: 11, row: 1 },
          { col: 11, row: 5 },
          { col: 7, row: 5 },
          { col: 7, row: 3 },
          { col: 5, row: 3 },
          { col: 5, row: 5 },
        ],
      },
      {
        id: "l2-jelly",
        kind: "jelly",
        speed: 1.65,
        patrol: [
          { col: 5, row: 7 },
          { col: 7, row: 7 },
          { col: 7, row: 9 },
          { col: 3, row: 9 },
          { col: 3, row: 7 },
        ],
      },
    ],
    powerUps: [
      {
        id: "l2-freeze",
        kind: "freeze",
        pos: { col: 1, row: 9 },
        durationSec: 4.5,
      },
      {
        id: "l2-sneaky",
        kind: "sneaky",
        pos: { col: 11, row: 7 },
        durationSec: 5,
      },
    ],
    bonuses: [
      { id: "l2-b1", kind: "donut", pos: { col: 5, row: 1 }, points: 200 },
      { id: "l2-b2", kind: "donut", pos: { col: 11, row: 9 }, points: 200 },
      { id: "l2-b3", kind: "cookie", pos: { col: 5, row: 11 }, points: 150 },
    ],
    starThresholds: {
      two: 1550,
      three: 2050,
    },
  },

  // =========================================================================
  // LEVEL 3 — The Dessert Vault (13 x 15)
  // Largest vault maze, 10 treats, 3 enemies (Pudding chases via BFS!),
  // Freeze Pop + Sugar Rush, risky bonus cakes!
  // =========================================================================
  {
    index: 2,
    number: 3,
    name: "The Dessert Vault",
    timeLimitSec: 135,
    grid: [
      "#############",
      "#S..*...*..E#",
      "#.#.###.#.#.#",
      "#.#.#...#.#.#",
      "#*#.#.#.#*#.#",
      "#...#.#.#...#",
      "#.###.#.###.#",
      "#*..#...#..*#",
      "#.#.#####.#.#",
      "#.#..*.*..#.#",
      "#.###.#.###.#",
      "#*....#....*#",
      "#.#.###.#.#.#",
      "#*..#...#..*#",
      "#############",
    ],
    theme: {
      floorA: "#F4ECE0",
      floorB: "#EAE0D0",
      wallTop: "#6D5E96",
      wallSide: "#4B3F6E",
      accent: "#FF795E",
      bgTint: "#EFEBF5",
    },
    enemies: [
      {
        id: "l3-cupcake",
        kind: "cupcake",
        speed: 1.95,
        patrol: [
          { col: 7, row: 1 },
          { col: 11, row: 1 },
          { col: 11, row: 5 },
          { col: 9, row: 5 },
          { col: 9, row: 3 },
          { col: 9, row: 1 },
        ],
      },
      {
        id: "l3-jelly",
        kind: "jelly",
        speed: 1.8,
        patrol: [
          { col: 3, row: 11 },
          { col: 5, row: 11 },
          { col: 5, row: 9 },
          { col: 7, row: 9 },
          { col: 7, row: 11 },
          { col: 9, row: 11 },
          { col: 11, row: 11 },
          { col: 11, row: 7 },
          { col: 9, row: 7 },
          { col: 9, row: 9 },
          { col: 7, row: 9 },
          { col: 3, row: 9 },
        ],
      },
      {
        id: "l3-pudding",
        kind: "pudding",
        speed: 1.72,
        chaseRange: 4.5,
        patrol: [
          { col: 5, row: 7 },
          { col: 7, row: 7 },
          { col: 7, row: 3 },
          { col: 5, row: 3 },
        ],
      },
    ],
    powerUps: [
      {
        id: "l3-freeze",
        kind: "freeze",
        pos: { col: 1, row: 9 },
        durationSec: 4.5,
      },
      {
        id: "l3-rush",
        kind: "rush",
        pos: { col: 11, row: 9 },
        durationSec: 5.5,
      },
    ],
    bonuses: [
      { id: "l3-b1", kind: "cake", pos: { col: 5, row: 5 }, points: 250 },
      { id: "l3-b2", kind: "donut", pos: { col: 7, row: 5 }, points: 200 },
      { id: "l3-b3", kind: "cake", pos: { col: 5, row: 13 }, points: 250 },
      { id: "l3-b4", kind: "donut", pos: { col: 7, row: 13 }, points: 200 },
    ],
    starThresholds: {
      two: 2050,
      three: 2700,
    },
  },
];
