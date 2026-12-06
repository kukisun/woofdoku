import { createRng, hashString, shuffle } from './prng';
import { solveRegions } from './solver';
import { DifficultyTier, LevelMeta, Puzzle } from './types';

const DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Generates a random valid non-touching permutation of size N (one dog per row/col,
 * no two dogs touching horizontally, vertically, or diagonally).
 */
function generateValidPlacement(n: number, rng: () => number): number[] {
  const cols = Array.from({ length: n }, (_, i) => i);
  const used = new Uint8Array(n);
  const sol = new Array<number>(n).fill(-1);

  function place(row: number): boolean {
    if (row === n) return true;
    const order = shuffle(cols, rng);
    for (const c of order) {
      if (used[c]) continue;
      if (row > 0 && Math.abs(sol[row - 1] - c) <= 1) continue;
      used[c] = 1;
      sol[row] = c;
      if (place(row + 1)) return true;
      used[c] = 0;
      sol[row] = -1;
    }
    return false;
  }

  if (!place(0)) {
    throw new Error(`No non-touching placement exists for size ${n}`);
  }
  return sol;
}

/**
 * Checks if a specific region remains orthogonally connected if cell (skipR, skipC) is removed.
 */
function isRegionConnectedWithout(
  regions: number[][],
  regId: number,
  skipR: number,
  skipC: number
): boolean {
  const n = regions.length;
  let total = 0;
  let startR = -1;
  let startC = -1;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r === skipR && c === skipC) continue;
      if (regions[r][c] === regId) {
        total++;
        if (startR === -1) {
          startR = r;
          startC = c;
        }
      }
    }
  }

  if (total === 0) return false;
  if (total === 1) return true;

  const visited = Array.from({ length: n }, () => new Uint8Array(n));
  const queue: Array<[number, number]> = [[startR, startC]];
  visited[startR][startC] = 1;
  let seen = 1;

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < n &&
        nc >= 0 &&
        nc < n &&
        !(nr === skipR && nc === skipC) &&
        !visited[nr][nc] &&
        regions[nr][nc] === regId
      ) {
        visited[nr][nc] = 1;
        seen++;
        queue.push([nr, nc]);
      }
    }
  }

  return seen === total;
}

/**
 * Grows N connected regions seeded from the solution's N dog positions.
 * Biases growth toward smaller regions so shapes feel organic and well-proportioned.
 */
function growOrganicRegions(
  n: number,
  solution: number[],
  rng: () => number,
  allowSingletons: number
): number[][] {
  const regions = Array.from({ length: n }, () => new Array<number>(n).fill(-1));
  const sizes = new Array<number>(n).fill(1);

  for (let r = 0; r < n; r++) {
    regions[r][solution[r]] = r;
  }

  let assigned = n;
  const totalCells = n * n;

  while (assigned < totalCells) {
    // Collect frontier moves: [targetR, targetC, fromRegion]
    const frontier: Array<[number, number, number]> = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regions[r][c] !== -1) continue;
        for (const [dr, dc] of DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < n && nc >= 0 && nc < n && regions[nr][nc] !== -1) {
            frontier.push([r, c, regions[nr][nc]]);
          }
        }
      }
    }

    if (frontier.length === 0) break;

    // Weight inversely by current region size to avoid overly tiny or giant regions
    const weights = frontier.map(([, , reg]) => {
      const s = sizes[reg];
      if (s === 1 && allowSingletons === 0) return 12;
      return 1 / (s * s + 0.3);
    });

    let sumW = 0;
    for (const w of weights) sumW += w;
    let pick = rng() * sumW;
    let chosenIdx = frontier.length - 1;
    for (let i = 0; i < frontier.length; i++) {
      pick -= weights[i];
      if (pick <= 0) {
        chosenIdx = i;
        break;
      }
    }

    const [tr, tc, reg] = frontier[chosenIdx];
    if (regions[tr][tc] === -1) {
      regions[tr][tc] = reg;
      sizes[reg]++;
      assigned++;
    }
  }

  return regions;
}

/**
 * Counts how many regions have size 1.
 */
function countSingletons(regions: number[][]): number {
  const n = regions.length;
  const counts = new Array<number>(n).fill(0);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      counts[regions[r][c]]++;
    }
  }
  return counts.filter((c) => c <= 1).length;
}

/**
 * Attempts targeted boundary mutations to eliminate alternate solutions while preserving
 * region connectivity and the target solution's pinned cells.
 */
function refineToUnique(
  regions: number[][],
  solution: number[],
  rng: () => number,
  maxSteps = 45
): boolean {
  const n = regions.length;
  const isPinned = (r: number, c: number) => solution[r] === c;

  for (let step = 0; step < maxSteps; step++) {
    const res = solveRegions(regions, 2);
    if (res.count === 1) return true;
    if (res.count === 0) return false;

    // Find an alternate solution different from `solution`
    const alt =
      res.solutions.find((s) => s.some((col, r) => col !== solution[r])) ?? res.solutions[0];

    // Collect cells where alt places a dog but solution does not
    const diffCells: Array<[number, number]> = [];
    for (let r = 0; r < n; r++) {
      const c = alt[r];
      if (c !== solution[r]) {
        diffCells.push([r, c]);
      }
    }

    // Try reassigning one of alt's cells to an adjacent region so alt collides with itself
    let mutated = false;
    const shuffledDiffs = shuffle(diffCells, rng);

    for (const [r, c] of shuffledDiffs) {
      if (isPinned(r, c)) continue;
      const oldReg = regions[r][c];
      if (!isRegionConnectedWithout(regions, oldReg, r, c)) continue;

      const neighborRegs = new Set<number>();
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && regions[nr][nc] !== oldReg) {
          neighborRegs.add(regions[nr][nc]);
        }
      }

      const candidates = shuffle(Array.from(neighborRegs), rng);
      if (candidates.length > 0) {
        regions[r][c] = candidates[0];
        mutated = true;
        break;
      }
    }

    if (!mutated) {
      // Fallback: mutate any random boundary non-pinned cell
      const boundary: Array<[number, number, number]> = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (isPinned(r, c)) continue;
          const oldReg = regions[r][c];
          for (const [dr, dc] of DIRS) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && regions[nr][nc] !== oldReg) {
              boundary.push([r, c, regions[nr][nc]]);
            }
          }
        }
      }
      const shuffledBoundary = shuffle(boundary, rng);
      for (const [r, c, newReg] of shuffledBoundary) {
        const oldReg = regions[r][c];
        if (isRegionConnectedWithout(regions, oldReg, r, c)) {
          regions[r][c] = newReg;
          mutated = true;
          break;
        }
      }
    }

    if (!mutated) return false;
  }

  return solveRegions(regions, 2).count === 1;
}

/**
 * Generates a guaranteed unique-solution Woofdoku puzzle deterministically from (size, seed).
 */
export function generatePuzzle(
  size: number,
  seed: number,
  id: string,
  difficulty: DifficultyTier
): Puzzle {
  const rng = createRng(seed);
  const maxSingletons = size <= 5 ? 1 : size <= 6 ? 1 : 0;

  for (let attempt = 0; attempt < 120; attempt++) {
    const solution = generateValidPlacement(size, rng);
    const regions = growOrganicRegions(size, solution, rng, attempt > 60 ? 2 : maxSingletons);

    if (refineToUnique(regions, solution, rng)) {
      const singletons = countSingletons(regions);
      if (singletons <= (attempt > 50 ? 2 : maxSingletons)) {
        // Shuffle region IDs so colors aren't strictly top-to-bottom ordered
        const perm = shuffle(
          Array.from({ length: size }, (_, i) => i),
          rng
        );
        const remapped = regions.map((row) => row.map((reg) => perm[reg]));
        return {
          id,
          size,
          regions: remapped,
          solution,
          difficulty,
          seed,
        };
      }
    }
  }

  // Guaranteed fallback without singleton restriction
  for (let attempt = 0; attempt < 200; attempt++) {
    const solution = generateValidPlacement(size, rng);
    const regions = growOrganicRegions(size, solution, rng, size);
    if (refineToUnique(regions, solution, rng, 80)) {
      return {
        id,
        size,
        regions,
        solution,
        difficulty,
        seed,
      };
    }
  }

  throw new Error(`Failed to generate unique puzzle for size=${size}, seed=${seed}`);
}

export const TIER_CONFIG: Record<
  DifficultyTier,
  {
    startLevel: number;
    endLevel: number;
    defaultSize: number;
    rewardBones: number;
  }
> = {
  puppy: { startLevel: 1, endLevel: 20, defaultSize: 5, rewardBones: 15 },
  shiba: { startLevel: 21, endLevel: 45, defaultSize: 6, rewardBones: 25 },
  corgi: { startLevel: 46, endLevel: 75, defaultSize: 7, rewardBones: 35 },
  husky: { startLevel: 76, endLevel: 100, defaultSize: 8, rewardBones: 50 },
  master: { startLevel: 101, endLevel: 120, defaultSize: 9, rewardBones: 75 },
};

export const TOTAL_LEVELS = 120;

export function getLevelMeta(levelNumber: number): LevelMeta {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, levelNumber));
  let tier: DifficultyTier = 'puppy';
  let size = 5;
  let rewardBones = 15;

  if (clamped <= 4) {
    tier = 'puppy';
    size = 4; // Friendly 4x4 intro tutorial levels!
    rewardBones = 15;
  } else if (clamped <= 20) {
    tier = 'puppy';
    size = 5;
    rewardBones = 15;
  } else if (clamped <= 45) {
    tier = 'shiba';
    size = 6;
    rewardBones = 25;
  } else if (clamped <= 75) {
    tier = 'corgi';
    size = 7;
    rewardBones = 35;
  } else if (clamped <= 100) {
    tier = 'husky';
    size = 8;
    rewardBones = 50;
  } else {
    tier = 'master';
    size = 9;
    rewardBones = 75;
  }

  const seed = hashString(`woofdoku-v1-level-${clamped}`);
  return {
    levelNumber: clamped,
    tier,
    size,
    seed,
    rewardBones,
  };
}

export function getLevelPuzzle(levelNumber: number): Puzzle {
  const meta = getLevelMeta(levelNumber);
  return generatePuzzle(meta.size, meta.seed, `level-${meta.levelNumber}`, meta.tier);
}

/**
 * Generates the deterministic Daily Challenge puzzle for YYYY-MM-DD.
 * Sizes cycle pleasantly across the week: Mon 6x6 -> Sun 8x8.
 */
export function getDailyPuzzle(dateStr: string): Puzzle {
  const parts = dateStr.split('-').map(Number);
  const dateObj = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  const dow = dateObj.getDay(); // 0=Sun, 1=Mon, ...
  const sizeByDow = [8, 6, 6, 7, 7, 8, 8];
  const tierByDow: DifficultyTier[] = [
    'husky',
    'shiba',
    'shiba',
    'corgi',
    'corgi',
    'husky',
    'husky',
  ];
  const size = sizeByDow[dow] ?? 7;
  const tier = tierByDow[dow] ?? 'corgi';
  const seed = hashString(`woofdoku-v1-daily-${dateStr}`);
  return generatePuzzle(size, seed, `daily-${dateStr}`, tier);
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
