import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Heart,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Settings,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { BoneIcon, DogAvatar, PawIcon } from '../components/DogAvatar';
import { PuzzleBoard, TapMode } from '../components/PuzzleBoard';
import { DogBreedId } from '../data/dogs';
import { AppTheme } from '../data/themes';
import { getSmartHint } from '../engine/hints';
import { computeAutoX, validateBoard } from '../engine/solver';
import { CellState, HintResult, Puzzle, cellKey } from '../engine/types';
import { Language, formatMessage } from '../i18n/translations';
import { soundEngine } from '../utils/audio';
import { hapticError, hapticLight, hapticMedium, hapticSuccess } from '../utils/haptics';
import { UserSettings } from '../utils/storage';

export type GameModeInfo =
  | { type: 'level'; levelNumber: number; rewardBones: number; hasNext: boolean }
  | { type: 'daily'; dateStr: string; rewardBones: number }
  | { type: 'free'; size: number; rewardBones: number };

interface GameScreenProps {
  puzzle: Puzzle;
  mode: GameModeInfo;
  theme: AppTheme;
  dogBreed: DogBreedId;
  settings: UserSettings;
  bones: number;
  onBack: () => void;
  onOpenSettings: () => void;
  onOpenTutorial: () => void;
  onToggleAutoX: () => void;
  onWin: (elapsedSeconds: number, mistakes: number) => void;
  onReviveCost: (cost: number) => boolean;
  onNext: () => void;
}

function createEmptyBoard(size: number): CellState[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => 'empty'));
}

function cloneBoard(b: CellState[][]): CellState[][] {
  return b.map((row) => [...row]);
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const MAX_HEARTS = 3;

export const GameScreen: React.FC<GameScreenProps> = ({
  puzzle,
  mode,
  theme,
  dogBreed,
  settings,
  bones,
  onBack,
  onOpenSettings,
  onOpenTutorial,
  onToggleAutoX,
  onWin,
  onReviveCost,
  onNext,
}) => {
  const lang: Language = settings.language;
  const t = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      formatMessage(lang, key, params),
    [lang]
  );

  const [board, setBoard] = useState<CellState[][]>(() => createEmptyBoard(puzzle.size));
  const [history, setHistory] = useState<CellState[][][]>([]);
  const [tapMode, setTapMode] = useState<TapMode>('cycle');
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  const [mistakes, setMistakes] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [wrongFlashCell, setWrongFlashCell] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<{
    kind: 'info' | 'error' | 'hint';
    text: string;
  } | null>(null);
  const [activeHint, setActiveHint] = useState<HintResult | null>(null);

  // Reset state whenever puzzle changes
  useEffect(() => {
    setBoard(createEmptyBoard(puzzle.size));
    setHistory([]);
    setHearts(MAX_HEARTS);
    setMistakes(0);
    setElapsed(0);
    setStatus('playing');
    setWrongFlashCell(null);
    setBannerMessage(null);
    setActiveHint(null);
  }, [puzzle.id, puzzle.size]);

  // Timer
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const validation = useMemo(() => validateBoard(board, puzzle.regions), [board, puzzle.regions]);
  const autoX = useMemo(() => computeAutoX(board, puzzle.regions), [board, puzzle.regions]);

  // Detect win
  useEffect(() => {
    if (status === 'playing' && validation.isSolved) {
      setStatus('won');
      setActiveHint(null);
      setBannerMessage(null);
      soundEngine.playWin();
      hapticSuccess();
      onWin(elapsed, mistakes);
    }
  }, [validation.isSolved, status, elapsed, mistakes, onWin]);

  // Update conflict banner in relaxed mode or when conflicts exist
  const conflictText = useMemo(() => {
    if (validation.reasons.has('touch')) return t('conflict.touch');
    if (validation.reasons.has('region')) return t('conflict.region');
    if (validation.reasons.has('row')) return t('conflict.row');
    if (validation.reasons.has('col')) return t('conflict.col');
    return null;
  }, [validation.reasons, t]);

  const triggerWrongGuess = useCallback(
    (r: number, c: number) => {
      const key = cellKey(r, c);
      setWrongFlashCell(key);
      setMistakes((m) => m + 1);
      setBannerMessage({ kind: 'error', text: t('conflict.wrong') });
      soundEngine.playError();
      hapticError();

      setHearts((prev) => {
        const next = Math.max(0, prev - 1);
        if (next === 0) {
          window.setTimeout(() => setStatus('lost'), 420);
        }
        return next;
      });

      window.setTimeout(() => {
        setWrongFlashCell((curr) => (curr === key ? null : curr));
      }, 480);
    },
    [t]
  );

  const commitBoardChange = useCallback(
    (nextBoard: CellState[][]) => {
      setHistory((prev) => [...prev.slice(-60), cloneBoard(board)]);
      setBoard(nextBoard);
      setActiveHint(null);
    },
    [board]
  );

  const applyPlaceDog = useCallback(
    (r: number, c: number) => {
      // In Classic 3-Heart mode, validate against unique solution
      if (!settings.relaxedMode && puzzle.solution[r] !== c) {
        triggerWrongGuess(r, c);
        return;
      }

      const next = cloneBoard(board);
      next[r][c] = 'dog';
      commitBoardChange(next);
      setBannerMessage(null);
      soundEngine.playDogPlace();
      hapticMedium();
    },
    [board, commitBoardChange, puzzle.solution, settings.relaxedMode, triggerWrongGuess]
  );

  const handleCellTap = useCallback(
    (r: number, c: number) => {
      if (status !== 'playing') return;
      const current = board[r][c];

      // Prevent accidentally tapping an Auto-X blocked tile into a dog in Classic mode
      if (
        settings.autoX &&
        current === 'empty' &&
        autoX[r][c] &&
        (tapMode === 'cycle' || tapMode === 'x')
      ) {
        hapticLight();
        return;
      }

      if (tapMode === 'x') {
        if (current === 'dog') {
          const next = cloneBoard(board);
          next[r][c] = 'empty';
          commitBoardChange(next);
          soundEngine.playClear();
          hapticLight();
        } else {
          const next = cloneBoard(board);
          next[r][c] = current === 'x' ? 'empty' : 'x';
          commitBoardChange(next);
          soundEngine.playMark();
          hapticLight();
        }
        return;
      }

      if (tapMode === 'dog') {
        if (current === 'dog') {
          const next = cloneBoard(board);
          next[r][c] = 'empty';
          commitBoardChange(next);
          soundEngine.playClear();
          hapticLight();
        } else {
          applyPlaceDog(r, c);
        }
        return;
      }

      // Default Cycle Mode (Meowdoku signature: Empty -> X -> Dog -> Empty)
      if (current === 'empty') {
        const next = cloneBoard(board);
        next[r][c] = 'x';
        commitBoardChange(next);
        soundEngine.playMark();
        hapticLight();
      } else if (current === 'x') {
        applyPlaceDog(r, c);
      } else {
        const next = cloneBoard(board);
        next[r][c] = 'empty';
        commitBoardChange(next);
        soundEngine.playClear();
        hapticLight();
      }
    },
    [
      applyPlaceDog,
      autoX,
      board,
      commitBoardChange,
      settings.autoX,
      status,
      tapMode,
    ]
  );

  const handleCellDragMark = useCallback(
    (r: number, c: number, targetState: 'x' | 'empty') => {
      if (status !== 'playing') return;
      setBoard((prev) => {
        const curr = prev[r][c];
        if (curr === 'dog') return prev;
        if (targetState === 'x' && (curr !== 'empty' || (settings.autoX && autoX[r][c]))) {
          return prev;
        }
        if (targetState === 'empty' && curr !== 'x') return prev;

        const next = cloneBoard(prev);
        next[r][c] = targetState;
        setHistory((h) => [...h.slice(-60), cloneBoard(prev)]);
        soundEngine.playMark();
        hapticLight();
        return next;
      });
    },
    [autoX, settings.autoX, status]
  );

  const handleUndo = () => {
    if (history.length === 0 || status !== 'playing') return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBoard(prev);
    setActiveHint(null);
    setBannerMessage(null);
    soundEngine.playClear();
    hapticLight();
  };

  const handleReset = () => {
    setBoard(createEmptyBoard(puzzle.size));
    setHistory([]);
    setHearts(MAX_HEARTS);
    setMistakes(0);
    setElapsed(0);
    setStatus('playing');
    setActiveHint(null);
    setBannerMessage(null);
    soundEngine.playClear();
    hapticMedium();
  };

  const handleHint = () => {
    if (status !== 'playing') return;
    const hint = getSmartHint(board, puzzle);
    if (!hint) return;
    setActiveHint(hint);
    setBannerMessage({
      kind: 'hint',
      text: t(hint.reasonKey, hint.reasonParams),
    });
    soundEngine.playChime();
    hapticMedium();
  };

  const handleRevive = () => {
    if (onReviveCost(10)) {
      setHearts(MAX_HEARTS);
      setStatus('playing');
      setBannerMessage(null);
      soundEngine.playChime();
      hapticSuccess();
    }
  };

  const titleLabel =
    mode.type === 'level'
      ? t('game.level', { level: mode.levelNumber })
      : mode.type === 'daily'
      ? `${t('game.dailyTitle')} · ${mode.dateStr.slice(5)}`
      : t('game.freePlay', { size: mode.size });

  const dogsRemaining = Math.max(0, puzzle.size - validation.dogsPlaced);

  const displayedBanner = conflictText
    ? { kind: 'error' as const, text: conflictText }
    : bannerMessage ?? { kind: 'info' as const, text: t('game.dragTip') };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <ConfettiBurst active={status === 'won'} />

      {/* Game Header */}
      <div className="top-bar">
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>

        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 16 }}>{titleLabel}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
            {t(`tier.${puzzle.difficulty}`)} · {puzzle.size}×{puzzle.size}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button className="icon-btn" onClick={onOpenTutorial} aria-label="Help">
            <HelpCircle size={19} />
          </button>
          <button className="icon-btn" onClick={onOpenSettings} aria-label="Settings">
            <Settings size={19} />
          </button>
        </div>
      </div>

      <div className="screen-body game-screen">
        {/* Compact Stats HUD */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface)',
            border: '1.5px solid var(--border)',
            borderRadius: 16,
            padding: '8px 14px',
          }}
        >
          {/* Hearts or Relaxed */}
          {settings.relaxedMode ? (
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                padding: '4px 10px',
                borderRadius: 99,
                background: 'rgba(62, 156, 99, 0.14)',
                color: 'var(--success)',
              }}
            >
              {t('game.relaxedBadge')}
            </span>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {Array.from({ length: MAX_HEARTS }, (_, i) => (
                <Heart
                  key={i}
                  size={18}
                  fill={i < hearts ? '#E85D68' : 'transparent'}
                  color={i < hearts ? '#E85D68' : 'var(--border)'}
                />
              ))}
            </div>
          )}

          {/* Dogs Left */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 13 }}>
            <DogAvatar breed={dogBreed} size={22} />
            <span>
              {t('game.dogsRemaining')}: <strong>{dogsRemaining}</strong>
            </span>
          </div>

          {/* Timer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontWeight: 800,
              fontSize: 13,
              fontVariantNumeric: 'tabular-nums',
              color: 'var(--text-muted)',
            }}
          >
            <Clock size={14} />
            {formatTime(elapsed)}
          </div>
        </div>

        {/* Status / Hint / Conflict Banner */}
        <div className={`status-banner ${displayedBanner.kind}`}>
          {displayedBanner.kind === 'hint' && <Lightbulb size={16} color="var(--primary)" />}
          <span>{displayedBanner.text}</span>
        </div>

        {/* Main Interactive Puzzle Board */}
        <PuzzleBoard
          puzzle={puzzle}
          board={board}
          autoX={autoX}
          showAutoX={settings.autoX}
          theme={theme}
          dogBreed={dogBreed}
          markStyle={settings.markStyle}
          tapMode={tapMode}
          conflicts={validation.conflicts}
          wrongFlashCell={wrongFlashCell}
          hint={activeHint}
          disabled={status !== 'playing'}
          onCellTap={handleCellTap}
          onCellDragMark={handleCellDragMark}
        />

        {/* Tap Mode Switcher */}
        <div className="tap-mode-bar">
          <button
            className={`tap-mode-pill ${tapMode === 'cycle' ? 'active' : ''}`}
            onClick={() => {
              setTapMode('cycle');
              hapticLight();
            }}
          >
            <Sparkles size={14} />
            {t('game.tapModeCycle')}
          </button>
          <button
            className={`tap-mode-pill ${tapMode === 'x' ? 'active' : ''}`}
            onClick={() => {
              setTapMode('x');
              hapticLight();
            }}
          >
            {settings.markStyle === 'paw' ? (
              <PawIcon size={14} />
            ) : (
              <X size={14} strokeWidth={3} />
            )}
            {t('game.tapModeX')}
          </button>
          <button
            className={`tap-mode-pill ${tapMode === 'dog' ? 'active' : ''}`}
            onClick={() => {
              setTapMode('dog');
              hapticLight();
            }}
          >
            <DogAvatar breed={dogBreed} size={17} />
            {t('game.tapModeDog')}
          </button>
        </div>

        {/* Bottom Utility Toolbar */}
        <div className="action-toolbar">
          <button className="action-btn" onClick={handleUndo} disabled={history.length === 0}>
            <Undo2 size={19} />
            <span>{t('game.undo')}</span>
          </button>

          <button className="action-btn" onClick={handleHint}>
            <Lightbulb size={19} color="var(--primary)" />
            <span>{t('game.hint')}</span>
          </button>

          <button
            className={`action-btn ${settings.autoX ? 'active-toggle' : ''}`}
            onClick={() => {
              onToggleAutoX();
              hapticLight();
            }}
          >
            <Sparkles size={19} />
            <span>{t('game.autoX')}</span>
          </button>

          <button className="action-btn" onClick={handleReset}>
            <RotateCcw size={19} />
            <span>{t('game.reset')}</span>
          </button>
        </div>
      </div>

      {/* Victory Modal */}
      {status === 'won' && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
              <div className="animate-dog-bounce">
                <DogAvatar breed={dogBreed} size={88} happy />
              </div>
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: 23, fontWeight: 900 }}>{t('win.title')}</h2>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--text-muted)' }}>
              {t('win.subtitle')}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 8,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  background: 'var(--surface-muted)',
                  borderRadius: 14,
                  padding: '10px 6px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t('win.time')}
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, marginTop: 2 }}>
                  {formatTime(elapsed)}
                </div>
              </div>
              <div
                style={{
                  background: 'var(--surface-muted)',
                  borderRadius: 14,
                  padding: '10px 6px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t('win.mistakes')}
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, marginTop: 2 }}>{mistakes}</div>
              </div>
              <div
                style={{
                  background: 'var(--surface-muted)',
                  borderRadius: 14,
                  padding: '10px 6px',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                  {t('win.reward')}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 900,
                    marginTop: 2,
                    color: 'var(--primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  +{mode.rewardBones}
                  <BoneIcon size={16} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {mode.type === 'level' && mode.hasNext && (
                <button className="btn-primary" onClick={onNext}>
                  {t('win.nextLevel')}
                </button>
              )}
              {mode.type === 'free' && (
                <button className="btn-primary" onClick={onNext}>
                  {t('win.newPuzzle')}
                </button>
              )}
              {mode.type === 'level' && !mode.hasNext && (
                <div style={{ fontWeight: 800, color: 'var(--primary)', marginBottom: 4 }}>
                  🎉 {t('win.allCleared')}
                </div>
              )}
              <button className="btn-secondary" onClick={onBack}>
                {t('win.backHome')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Out of Hearts Modal */}
      {status === 'lost' && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
              <DogAvatar breed={dogBreed} size={78} />
            </div>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 900 }}>{t('lose.title')}</h2>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--text-muted)' }}>
              {t('lose.subtitle')}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                className="btn-primary"
                disabled={bones < 10}
                onClick={handleRevive}
              >
                {bones >= 10 ? t('lose.revive') : t('lose.notEnoughBones')}
              </button>
              <button className="btn-secondary" onClick={handleReset}>
                {t('lose.retry')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
