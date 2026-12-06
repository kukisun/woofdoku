import { computeAutoX } from './solver';
import { CellState, Coord, HintResult, Puzzle } from './types';

/**
 * Smart human-friendly deduction hint system.
 * Looks for the cleanest logical next step before falling back to revealing the tightest region.
 */
export function getSmartHint(board: CellState[][], puzzle: Puzzle): HintResult | null {
  const n = puzzle.size;
  const { regions, solution } = puzzle;

  // 1. Check if any currently placed dog is incorrect (possible in Relaxed Mode)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'dog' && solution[r] !== c) {
        return {
          cell: { r, c },
          action: 'remove',
          reasonKey: 'hint.removeWrong',
          highlightCells: [{ r, c }],
        };
      }
    }
  }

  const autoX = computeAutoX(board, regions);
  const isAvailable = (r: number, c: number) =>
    board[r][c] === 'empty' && !autoX[r][c];

  // Track which rows, cols, regions already have a dog
  const rowHasDog = new Array<boolean>(n).fill(false);
  const colHasDog = new Array<boolean>(n).fill(false);
  const regHasDog = new Array<boolean>(n).fill(false);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === 'dog') {
        rowHasDog[r] = true;
        colHasDog[c] = true;
        regHasDog[regions[r][c]] = true;
      }
    }
  }

  // 2. Single candidate in a colored region
  for (let reg = 0; reg < n; reg++) {
    if (regHasDog[reg]) continue;
    const avail: Coord[] = [];
    const allReg: Coord[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regions[r][c] === reg) {
          allReg.push({ r, c });
          if (isAvailable(r, c)) avail.push({ r, c });
        }
      }
    }
    if (avail.length === 1 && solution[avail[0].r] === avail[0].c) {
      return {
        cell: avail[0],
        action: 'dog',
        reasonKey: 'hint.regionSingle',
        highlightCells: allReg,
      };
    }
  }

  // 3. Single candidate in a row
  for (let r = 0; r < n; r++) {
    if (rowHasDog[r]) continue;
    const avail: Coord[] = [];
    const allRow: Coord[] = [];
    for (let c = 0; c < n; c++) {
      allRow.push({ r, c });
      if (isAvailable(r, c)) avail.push({ r, c });
    }
    if (avail.length === 1 && solution[avail[0].r] === avail[0].c) {
      return {
        cell: avail[0],
        action: 'dog',
        reasonKey: 'hint.rowSingle',
        reasonParams: { row: r + 1 },
        highlightCells: allRow,
      };
    }
  }

  // 4. Single candidate in a column
  for (let c = 0; c < n; c++) {
    if (colHasDog[c]) continue;
    const avail: Coord[] = [];
    const allCol: Coord[] = [];
    for (let r = 0; r < n; r++) {
      allCol.push({ r, c });
      if (isAvailable(r, c)) avail.push({ r, c });
    }
    if (avail.length === 1 && solution[avail[0].r] === avail[0].c) {
      return {
        cell: avail[0],
        action: 'dog',
        reasonKey: 'hint.colSingle',
        reasonParams: { col: c + 1 },
        highlightCells: allCol,
      };
    }
  }

  // 5. Region confined to a single row or single column -> eliminates other cells in that line
  for (let reg = 0; reg < n; reg++) {
    if (regHasDog[reg]) continue;
    const avail: Coord[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regions[r][c] === reg && isAvailable(r, c)) {
          avail.push({ r, c });
        }
      }
    }
    if (avail.length < 2) continue;

    const allSameRow = avail.every((p) => p.r === avail[0].r);
    if (allSameRow) {
      const targetRow = avail[0].r;
      for (let c = 0; c < n; c++) {
        if (regions[targetRow][c] !== reg && isAvailable(targetRow, c)) {
          return {
            cell: { r: targetRow, c },
            action: 'x',
            reasonKey: 'hint.regionLineRow',
            reasonParams: { row: targetRow + 1 },
            highlightCells: [...avail, { r: targetRow, c }],
          };
        }
      }
    }

    const allSameCol = avail.every((p) => p.c === avail[0].c);
    if (allSameCol) {
      const targetCol = avail[0].c;
      for (let r = 0; r < n; r++) {
        if (regions[r][targetCol] !== reg && isAvailable(r, targetCol)) {
          return {
            cell: { r, c: targetCol },
            action: 'x',
            reasonKey: 'hint.regionLineCol',
            reasonParams: { col: targetCol + 1 },
            highlightCells: [...avail, { r, c: targetCol }],
          };
        }
      }
    }
  }

  // 6. Fallback: reveal the dog in the unsolved region with the fewest remaining available cells
  let bestCell: Coord | null = null;
  let bestCount = Infinity;
  let bestHighlight: Coord[] = [];

  for (let reg = 0; reg < n; reg++) {
    if (regHasDog[reg]) continue;
    let availCount = 0;
    let solCell: Coord | null = null;
    const regCells: Coord[] = [];

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (regions[r][c] === reg) {
          regCells.push({ r, c });
          if (isAvailable(r, c)) availCount++;
          if (solution[r] === c) solCell = { r, c };
        }
      }
    }

    if (solCell && board[solCell.r][solCell.c] !== 'dog' && availCount < bestCount) {
      bestCount = availCount;
      bestCell = solCell;
      bestHighlight = regCells;
    }
  }

  if (bestCell) {
    return {
      cell: bestCell,
      action: 'dog',
      reasonKey: 'hint.deduction',
      highlightCells: bestHighlight,
    };
  }

  return null;
}
