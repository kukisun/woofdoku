import { CellState, ConflictReason, ValidationResult, cellKey } from './types';

export interface SolveResult {
  count: number;
  solutions: number[][];
}

/**
 * Fast exact solver for Woofdoku (1-Star Battle / Queens on colored regions).
 * Rules:
 *  - Exactly 1 dog per row
 *  - Exactly 1 dog per column
 *  - Exactly 1 dog per colored region
 *  - No two dogs touch horizontally, vertically, or diagonally
 */
export function solveRegions(regions: number[][], limit = 2): SolveResult {
  const n = regions.length;
  const regionCells: Array<Array<[number, number]>> = Array.from({ length: n }, () => []);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const reg = regions[r][c];
      if (reg >= 0 && reg < n) {
        regionCells[reg].push([r, c]);
      }
    }
  }

  for (let reg = 0; reg < n; reg++) {
    if (regionCells[reg].length === 0) {
      return { count: 0, solutions: [] };
    }
  }

  const rowUsed = new Uint8Array(n);
  const colUsed = new Uint8Array(n);
  const regUsed = new Uint8Array(n);
  const blocked = Array.from({ length: n }, () => new Uint8Array(n));
  const current = new Array<number>(n).fill(-1);
  const solutions: number[][] = [];

  function markAdjacent(r: number, c: number, delta: number) {
    for (let dr = -1; dr <= 1; dr++) {
      const nr = r + dr;
      if (nr < 0 || nr >= n) continue;
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc;
        if (nc < 0 || nc >= n) continue;
        blocked[nr][nc] += delta;
      }
    }
  }

  function backtrack(placed: number) {
    if (solutions.length >= limit) return;
    if (placed === n) {
      solutions.push([...current]);
      return;
    }

    // MRV heuristic: choose the unassigned region with fewest currently valid cells
    let bestReg = -1;
    let bestCount = Infinity;

    for (let reg = 0; reg < n; reg++) {
      if (regUsed[reg]) continue;
      let valid = 0;
      const cells = regionCells[reg];
      for (let i = 0; i < cells.length; i++) {
        const [r, c] = cells[i];
        if (!rowUsed[r] && !colUsed[c] && blocked[r][c] === 0) {
          valid++;
        }
      }
      if (valid === 0) return; // dead end
      if (valid < bestCount) {
        bestCount = valid;
        bestReg = reg;
        if (valid === 1) break;
      }
    }

    if (bestReg === -1) return;

    // Also quick check: every unused row must have at least one valid cell
    for (let r = 0; r < n; r++) {
      if (rowUsed[r]) continue;
      let hasCandidate = false;
      for (let c = 0; c < n; c++) {
        if (!colUsed[c] && !regUsed[regions[r][c]] && blocked[r][c] === 0) {
          hasCandidate = true;
          break;
        }
      }
      if (!hasCandidate) return;
    }

    regUsed[bestReg] = 1;
    const candidates = regionCells[bestReg];
    for (let i = 0; i < candidates.length; i++) {
      const [r, c] = candidates[i];
      if (rowUsed[r] || colUsed[c] || blocked[r][c] > 0) continue;

      rowUsed[r] = 1;
      colUsed[c] = 1;
      current[r] = c;
      markAdjacent(r, c, 1);

      backtrack(placed + 1);

      markAdjacent(r, c, -1);
      current[r] = -1;
      rowUsed[r] = 0;
      colUsed[c] = 0;

      if (solutions.length >= limit) break;
    }
    regUsed[bestReg] = 0;
  }

  backtrack(0);
  return { count: solutions.length, solutions };
}

/**
 * Validates current board placement against all 4 rules.
 */
export function validateBoard(board: CellState[][], regions: number[][]): ValidationResult {
  const n = board.length;
  const dogs: Array<{ r: number; c: number; reg: number }> = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'dog') {
        dogs.push({ r, c, reg: regions[r][c] });
      }
    }
  }

  const conflicts = new Set<string>();
  const reasons = new Set<ConflictReason>();

  for (let i = 0; i < dogs.length; i++) {
    for (let j = i + 1; j < dogs.length; j++) {
      const a = dogs[i];
      const b = dogs[j];
      let hasConflict = false;

      if (a.r === b.r) {
        reasons.add('row');
        hasConflict = true;
      }
      if (a.c === b.c) {
        reasons.add('col');
        hasConflict = true;
      }
      if (a.reg === b.reg) {
        reasons.add('region');
        hasConflict = true;
      }
      if (Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1) {
        reasons.add('touch');
        hasConflict = true;
      }

      if (hasConflict) {
        conflicts.add(cellKey(a.r, a.c));
        conflicts.add(cellKey(b.r, b.c));
      }
    }
  }

  return {
    conflicts,
    reasons,
    dogsPlaced: dogs.length,
    isSolved: dogs.length === n && conflicts.size === 0,
  };
}

/**
 * Computes which empty cells are automatically ruled out by currently placed dogs.
 */
export function computeAutoX(board: CellState[][], regions: number[][]): boolean[][] {
  const n = board.length;
  const autoX = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const dogs: Array<{ r: number; c: number; reg: number }> = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'dog') {
        dogs.push({ r, c, reg: regions[r][c] });
      }
    }
  }

  for (const d of dogs) {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (board[r][c] === 'dog') continue;
        if (
          r === d.r ||
          c === d.c ||
          regions[r][c] === d.reg ||
          (Math.abs(r - d.r) <= 1 && Math.abs(c - d.c) <= 1)
        ) {
          autoX[r][c] = true;
        }
      }
    }
  }

  return autoX;
}
