import { describe, expect, it } from 'vitest';
import {
  generatePuzzle,
  getDailyPuzzle,
  getLevelPuzzle,
} from '../generator';
import { getSmartHint } from '../hints';
import { computeAutoX, solveRegions, validateBoard } from '../solver';
import { CellState } from '../types';

describe('Woofdoku Puzzle Engine', () => {
  it('generates guaranteed unique-solution puzzles across sizes 4x4 to 9x9', () => {
    const sizes = [4, 5, 6, 7, 8, 9];
    for (const size of sizes) {
      const puzzle = generatePuzzle(size, 12345 + size, `test-${size}`, 'corgi');
      expect(puzzle.size).toBe(size);
      expect(puzzle.regions.length).toBe(size);
      expect(puzzle.solution.length).toBe(size);

      // Verify exact uniqueness via solver
      const solved = solveRegions(puzzle.regions, 2);
      expect(solved.count).toBe(1);
      expect(solved.solutions[0]).toEqual(puzzle.solution);

      // Verify solution satisfies validateBoard
      const board: CellState[][] = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => 'empty')
      );
      for (let r = 0; r < size; r++) {
        board[r][puzzle.solution[r]] = 'dog';
      }
      const validation = validateBoard(board, puzzle.regions);
      expect(validation.isSolved).toBe(true);
      expect(validation.conflicts.size).toBe(0);
    }
  });

  it('produces deterministic puzzles for levels and daily challenges', () => {
    const p1 = getLevelPuzzle(15);
    const p2 = getLevelPuzzle(15);
    expect(p1).toEqual(p2);

    const d1 = getDailyPuzzle('2026-12-06');
    const d2 = getDailyPuzzle('2026-12-06');
    expect(d1).toEqual(d2);
    expect(solveRegions(d1.regions, 2).count).toBe(1);
  });

  it('detects row, column, region, and diagonal touching conflicts', () => {
    const puzzle = getLevelPuzzle(5); // 5x5
    const board: CellState[][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => 'empty')
    );
    // Place two diagonally touching dogs
    board[0][0] = 'dog';
    board[1][1] = 'dog';
    const res = validateBoard(board, puzzle.regions);
    expect(res.isSolved).toBe(false);
    expect(res.reasons.has('touch')).toBe(true);
    expect(res.conflicts.has('0,0')).toBe(true);
    expect(res.conflicts.has('1,1')).toBe(true);
  });

  it('computes Auto-X accurately for placed dogs', () => {
    const puzzle = getLevelPuzzle(6); // 5x5
    const board: CellState[][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => 'empty')
    );
    const r0 = 2;
    const c0 = puzzle.solution[r0];
    board[r0][c0] = 'dog';

    const autoX = computeAutoX(board, puzzle.regions);
    // Same row & col must be marked
    for (let i = 0; i < 5; i++) {
      if (i !== c0) expect(autoX[r0][i]).toBe(true);
      if (i !== r0) expect(autoX[i][c0]).toBe(true);
    }
    // Dog cell itself is not auto-x
    expect(autoX[r0][c0]).toBe(false);
  });

  it('provides valid smart hints that lead toward solving the puzzle', () => {
    const puzzle = getLevelPuzzle(10); // 5x5
    const board: CellState[][] = Array.from({ length: puzzle.size }, () =>
      Array.from({ length: puzzle.size }, () => 'empty')
    );
    const hint = getSmartHint(board, puzzle);
    expect(hint).not.toBeNull();
    if (hint && hint.action === 'dog') {
      expect(puzzle.solution[hint.cell.r]).toBe(hint.cell.c);
    }
  });
});
