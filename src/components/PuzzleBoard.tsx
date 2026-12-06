import React, { useRef } from 'react';
import { X } from 'lucide-react';
import { DogBreedId } from '../data/dogs';
import { AppTheme } from '../data/themes';
import { CellState, HintResult, Puzzle, cellKey } from '../engine/types';
import { MarkStyle } from '../utils/storage';
import { DogAvatar, PawIcon } from './DogAvatar';

export type TapMode = 'cycle' | 'x' | 'dog';

interface PuzzleBoardProps {
  puzzle: Puzzle;
  board: CellState[][];
  autoX: boolean[][];
  showAutoX: boolean;
  theme: AppTheme;
  dogBreed: DogBreedId;
  markStyle: MarkStyle;
  tapMode: TapMode;
  conflicts: Set<string>;
  wrongFlashCell: string | null;
  hint: HintResult | null;
  disabled?: boolean;
  onCellTap: (r: number, c: number) => void;
  onCellDragMark: (r: number, c: number, targetState: 'x' | 'empty') => void;
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  puzzle,
  board,
  autoX,
  showAutoX,
  theme,
  dogBreed,
  markStyle,
  conflicts,
  wrongFlashCell,
  hint,
  disabled = false,
  onCellTap,
  onCellDragMark,
}) => {
  const n = puzzle.size;

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startR: number;
    startC: number;
    dragAction: 'x' | 'empty' | null;
    hasDragged: boolean;
    visited: Set<string>;
  }>({
    active: false,
    pointerId: null,
    startR: -1,
    startC: -1,
    dragAction: null,
    hasDragged: false,
    visited: new Set(),
  });

  const hintContextSet = new Set<string>(
    hint ? hint.highlightCells.map((p) => cellKey(p.r, p.c)) : []
  );
  const hintTargetKey = hint ? cellKey(hint.cell.r, hint.cell.c) : null;

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault();
    const cellState = board[r][c];
    const dragAction: 'x' | 'empty' | null =
      cellState === 'empty' ? 'x' : cellState === 'x' ? 'empty' : null;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startR: r,
      startC: c,
      dragAction,
      hasDragged: false,
      visited: new Set([cellKey(r, c)]),
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag.active || drag.dragAction === null || disabled) return;

    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const cellEl = el?.closest('[data-cell]') as HTMLElement | null;
    if (!cellEl) return;

    const raw = cellEl.dataset.cell;
    if (!raw) return;
    const [rStr, cStr] = raw.split(',');
    const r = Number(rStr);
    const c = Number(cStr);
    const key = cellKey(r, c);

    if (drag.visited.has(key)) return;

    // First time moving into a second cell -> apply drag action to the starting cell too
    if (!drag.hasDragged) {
      drag.hasDragged = true;
      onCellDragMark(drag.startR, drag.startC, drag.dragAction);
    }

    drag.visited.add(key);
    onCellDragMark(r, c, drag.dragAction);
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (!drag.active) return;

    const { startR, startC, hasDragged } = drag;
    dragRef.current.active = false;
    dragRef.current.pointerId = null;

    if (!hasDragged && !disabled && startR >= 0 && startC >= 0) {
      onCellTap(startR, startC);
    }
  };

  const markIconSize = n <= 5 ? 22 : n <= 7 ? 18 : 15;

  return (
    <div
      className="board-frame"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div
        className="board-grid"
        style={{
          gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
        }}
      >
        {puzzle.regions.map((rowRegs, r) =>
          rowRegs.map((regId, c) => {
            const key = cellKey(r, c);
            const state = board[r]?.[c] ?? 'empty';
            const isAutoX = showAutoX && state === 'empty' && (autoX[r]?.[c] ?? false);
            const isConflict = conflicts.has(key);
            const isWrongFlash = wrongFlashCell === key;
            const isHintTarget = hintTargetKey === key;
            const isHintContext = !isHintTarget && hintContextSet.has(key);

            // Compute crisp borders between different regions vs subtle inner lines
            const topDiff = r > 0 && puzzle.regions[r - 1][c] !== regId;
            const bottomDiff = r < n - 1 && puzzle.regions[r + 1][c] !== regId;
            const leftDiff = c > 0 && puzzle.regions[r][c - 1] !== regId;
            const rightDiff = c < n - 1 && puzzle.regions[r][c + 1] !== regId;

            const thick = `1.6px solid ${theme.regionBorder}`;
            const thin = `0.75px solid ${theme.cellGridLine}`;
            const none = '0px solid transparent';

            const bgColor = theme.regionColors[regId % theme.regionColors.length];

            const classNames = ['board-cell'];
            if (isConflict) classNames.push('cell-conflict');
            if (isWrongFlash) classNames.push('cell-wrong-flash');
            if (isHintTarget) classNames.push('cell-hint-target');
            if (isHintContext) classNames.push('cell-hint-context');

            return (
              <div
                key={key}
                data-cell={key}
                role="button"
                aria-label={`Row ${r + 1} Col ${c + 1} ${state}`}
                className={classNames.join(' ')}
                onPointerDown={(e) => handlePointerDown(r, c, e)}
                style={{
                  backgroundColor: bgColor,
                  borderTop: r === 0 ? none : topDiff ? thick : thin,
                  borderBottom: r === n - 1 ? none : bottomDiff ? thick : thin,
                  borderLeft: c === 0 ? none : leftDiff ? thick : thin,
                  borderRight: c === n - 1 ? none : rightDiff ? thick : thin,
                }}
              >
                {state === 'dog' && (
                  <div className="cell-dog-wrap">
                    <DogAvatar breed={dogBreed} />
                  </div>
                )}

                {state === 'x' && (
                  <div className="cell-mark-manual">
                    {markStyle === 'paw' ? (
                      <PawIcon size={markIconSize} />
                    ) : (
                      <X size={markIconSize} strokeWidth={2.8} />
                    )}
                  </div>
                )}

                {isAutoX && (
                  <div className="cell-mark-auto">
                    {markStyle === 'paw' ? (
                      <PawIcon size={markIconSize - 2} />
                    ) : (
                      <X size={markIconSize - 2} strokeWidth={2.4} />
                    )}
                  </div>
                )}

                {isWrongFlash && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(226, 83, 83, 0.28)',
                      color: '#C82828',
                    }}
                  >
                    <X size={markIconSize + 6} strokeWidth={3.5} />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
