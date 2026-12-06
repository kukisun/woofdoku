export type CellState = 'empty' | 'x' | 'dog';

export type DifficultyTier = 'puppy' | 'shiba' | 'corgi' | 'husky' | 'master';

export interface Coord {
  r: number;
  c: number;
}

export interface Puzzle {
  id: string;
  size: number;
  /** regions[r][c] is the region ID in [0, size - 1] */
  regions: number[][];
  /** solution[r] = c means row r has its unique dog at column c */
  solution: number[];
  difficulty: DifficultyTier;
  seed: number;
}

export type ConflictReason = 'row' | 'col' | 'region' | 'touch';

export interface ValidationResult {
  conflicts: Set<string>;
  reasons: Set<ConflictReason>;
  dogsPlaced: number;
  isSolved: boolean;
}

export interface HintResult {
  cell: Coord;
  action: 'dog' | 'x' | 'remove';
  reasonKey:
    | 'hint.removeWrong'
    | 'hint.regionSingle'
    | 'hint.rowSingle'
    | 'hint.colSingle'
    | 'hint.regionLineRow'
    | 'hint.regionLineCol'
    | 'hint.deduction';
  reasonParams?: Record<string, string | number>;
  highlightCells: Coord[];
}

export interface LevelMeta {
  levelNumber: number;
  tier: DifficultyTier;
  size: number;
  seed: number;
  rewardBones: number;
}

export function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}
