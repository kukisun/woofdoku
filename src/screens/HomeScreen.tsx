import React from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  Play,
  Shuffle,
  Trophy,
} from 'lucide-react';
import { BoneIcon, DogAvatar } from '../components/DogAvatar';
import { TOTAL_LEVELS, getTodayDateString } from '../engine/generator';
import { Language, formatMessage } from '../i18n/translations';
import { PlayerProgress, computeDailyStreak, getNextUnfinishedLevel } from '../utils/storage';

interface HomeScreenProps {
  progress: PlayerProgress;
  onPlayLevel: (levelNumber: number) => void;
  onPlayDaily: (dateStr: string) => void;
  onPlayFree: (size: number) => void;
  onOpenTutorial: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  onPlayLevel,
  onPlayDaily,
  onPlayFree,
  onOpenTutorial,
}) => {
  const lang: Language = progress.settings.language;
  const t = (key: string, params?: Record<string, string | number>) =>
    formatMessage(lang, key, params);

  const todayStr = getTodayDateString();
  const isTodayDone = Boolean(progress.dailyCompleted[todayStr]);
  const streak = computeDailyStreak(progress.dailyCompleted, todayStr);
  const clearedCount = Object.keys(progress.completedLevels).length;
  const nextLevel = getNextUnfinishedLevel(progress.completedLevels, TOTAL_LEVELS);

  return (
    <div className="screen-body">
      {/* Hero Banner */}
      <div className="card-hero">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 16,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-block',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--primary)',
                marginBottom: 4,
              }}
            >
              {t('appSubtitle')}
            </div>
            <h1 style={{ margin: '0 0 6px', fontSize: 28, fontWeight: 900, lineHeight: 1.15 }}>
              {t('appName')}
            </h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>
              {t('tagline')}
            </p>
          </div>
          <div className="animate-dog-bounce" style={{ flexShrink: 0 }}>
            <DogAvatar breed={progress.equippedDog} size={86} happy />
          </div>
        </div>

        <button className="btn-primary" onClick={() => onPlayLevel(nextLevel)}>
          <Play size={18} fill="currentColor" />
          {clearedCount === 0
            ? t('home.startJourney')
            : t('home.continueLevel', { level: nextLevel })}
        </button>
      </div>

      {/* Quick Stats Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        <div className="card" style={{ padding: '12px 10px', textAlign: 'center' }}>
          <Flame size={18} color="#E07A3C" style={{ marginBottom: 4 }} />
          <div style={{ fontSize: 18, fontWeight: 900 }}>{streak}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
            {t('home.streak')}
          </div>
        </div>
        <div className="card" style={{ padding: '12px 10px', textAlign: 'center' }}>
          <Trophy size={18} color="#E5A938" style={{ marginBottom: 4 }} />
          <div style={{ fontSize: 18, fontWeight: 900 }}>{clearedCount}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
            {t('home.cleared')}
          </div>
        </div>
        <div className="card" style={{ padding: '12px 10px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
            <BoneIcon size={20} />
          </div>
          <div style={{ fontSize: 18, fontWeight: 900 }}>{progress.bones}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
            {t('home.bones')}
          </div>
        </div>
      </div>

      {/* Daily Challenge Card */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              background: isTodayDone
                ? 'rgba(62, 156, 99, 0.15)'
                : 'rgba(224, 122, 60, 0.14)',
              color: isTodayDone ? 'var(--success)' : 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isTodayDone ? <CheckCircle2 size={24} /> : <Calendar size={24} />}
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 15 }}>{t('home.dailyChallenge')}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              {todayStr} · +40 🦴
            </div>
          </div>
        </div>

        <button
          onClick={() => onPlayDaily(todayStr)}
          style={{
            padding: '10px 14px',
            borderRadius: 14,
            background: isTodayDone ? 'var(--surface-muted)' : 'var(--primary)',
            color: isTodayDone ? 'var(--success)' : 'var(--primary-text)',
            fontWeight: 800,
            fontSize: 13,
            flexShrink: 0,
          }}
        >
          {isTodayDone ? t('home.dailyDone') : t('home.dailyPlay')}
        </button>
      </div>

      {/* Endless Free Play Card */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Shuffle size={18} color="var(--primary)" />
          <span style={{ fontWeight: 900, fontSize: 15 }}>{t('home.quickPlay')}</span>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--text-muted)' }}>
          {t('home.quickPlayDesc')}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {[5, 6, 7, 8, 9].map((sz) => (
            <button
              key={sz}
              onClick={() => onPlayFree(sz)}
              style={{
                padding: '10px 4px',
                borderRadius: 14,
                background: 'var(--surface-muted)',
                border: '1.5px solid var(--border)',
                fontWeight: 900,
                fontSize: 14,
                color: 'var(--text)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <span>
                {sz}×{sz}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* How to Play link */}
      <button className="btn-secondary" onClick={onOpenTutorial}>
        <BookOpen size={17} />
        {t('home.howToPlay')}
      </button>
    </div>
  );
};
