import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { TIER_CONFIG, TOTAL_LEVELS } from '../engine/generator';
import { DifficultyTier } from '../engine/types';
import { Language, formatMessage } from '../i18n/translations';
import { PlayerProgress, getNextUnfinishedLevel } from '../utils/storage';

interface LevelsScreenProps {
  progress: PlayerProgress;
  onSelectLevel: (levelNumber: number) => void;
}

const TIERS: DifficultyTier[] = ['puppy', 'shiba', 'corgi', 'husky', 'master'];

export const LevelsScreen: React.FC<LevelsScreenProps> = ({ progress, onSelectLevel }) => {
  const lang: Language = progress.settings.language;
  const t = (key: string, params?: Record<string, string | number>) =>
    formatMessage(lang, key, params);

  const nextLevel = getNextUnfinishedLevel(progress.completedLevels, TOTAL_LEVELS);
  const initialTier =
    TIERS.find(
      (tier) =>
        nextLevel >= TIER_CONFIG[tier].startLevel && nextLevel <= TIER_CONFIG[tier].endLevel
    ) ?? 'puppy';

  const [selectedTier, setSelectedTier] = useState<DifficultyTier>(initialTier);
  const cfg = TIER_CONFIG[selectedTier];
  const clearedTotal = Object.keys(progress.completedLevels).length;

  const levelsInTier = Array.from(
    { length: cfg.endLevel - cfg.startLevel + 1 },
    (_, i) => cfg.startLevel + i
  );

  return (
    <div className="screen-body">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>{t('levels.title')}</h2>
        <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--primary)' }}>
          {t('levels.progress', { done: clearedTotal, total: TOTAL_LEVELS })}
        </span>
      </div>

      {/* Tier selector pills */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          overflowX: 'auto',
          paddingBottom: 4,
          scrollbarWidth: 'none',
        }}
      >
        {TIERS.map((tier) => {
          const active = tier === selectedTier;
          const tierCfg = TIER_CONFIG[tier];
          const sizeLabel = tier === 'puppy' ? '4–5×' : `${tierCfg.defaultSize}×${tierCfg.defaultSize}`;
          return (
            <button
              key={tier}
              onClick={() => setSelectedTier(tier)}
              style={{
                padding: '9px 14px',
                borderRadius: 14,
                whiteSpace: 'nowrap',
                border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                background: active ? 'var(--primary)' : 'var(--surface)',
                color: active ? 'var(--primary-text)' : 'var(--text)',
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              {t(`tier.${tier}`)} ({sizeLabel})
            </button>
          );
        })}
      </div>

      {/* Level grid */}
      <div className="card">
        <div className="level-grid">
          {levelsInTier.map((lvl) => {
            const isDone = Boolean(progress.completedLevels[lvl]);
            const isCurrent = lvl === nextLevel;
            return (
              <button
                key={lvl}
                onClick={() => onSelectLevel(lvl)}
                className={`level-tile ${isDone ? 'done' : isCurrent ? 'current' : ''}`}
              >
                <span>{lvl}</span>
                {isDone && (
                  <Check
                    size={12}
                    strokeWidth={3.2}
                    style={{ position: 'absolute', bottom: 4, right: 5 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
