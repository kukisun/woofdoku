import React, { useMemo, useState } from 'react';
import { Calendar as CalIcon, Check, Flame, Play, Trophy } from 'lucide-react';
import { getTodayDateString } from '../engine/generator';
import { Language, formatMessage } from '../i18n/translations';
import { PlayerProgress, computeDailyStreak } from '../utils/storage';

interface DailyScreenProps {
  progress: PlayerProgress;
  onPlayDaily: (dateStr: string) => void;
}

export const DailyScreen: React.FC<DailyScreenProps> = ({ progress, onPlayDaily }) => {
  const lang: Language = progress.settings.language;
  const t = (key: string, params?: Record<string, string | number>) =>
    formatMessage(lang, key, params);

  const todayStr = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const streak = computeDailyStreak(progress.dailyCompleted, todayStr);
  const totalDaily = Object.keys(progress.dailyCompleted).length;

  const calendar = useMemo(() => {
    const [year, month, todayDay] = todayStr.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null; isFuture: boolean }> = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, dateStr: null, isFuture: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr: ds, isFuture: d > todayDay });
    }

    const monthTitle =
      lang === 'zh-TW'
        ? `${year} 年 ${month} 月`
        : new Date(year, month - 1, 1).toLocaleString('en-US', {
            month: 'long',
            year: 'numeric',
          });

    return { cells, monthTitle };
  }, [todayStr, lang]);

  const weekdays =
    lang === 'zh-TW'
      ? ['日', '一', '二', '三', '四', '五', '六']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const isSelectedDone = Boolean(progress.dailyCompleted[selectedDate]);

  return (
    <div className="screen-body">
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 900 }}>{t('daily.title')}</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
          {t('daily.subtitle')}
        </p>
      </div>

      {/* Streak & Total cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              background: 'rgba(224, 122, 60, 0.14)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Flame size={22} />
          </div>
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
              {t('daily.streakLabel')}
            </div>
            <div style={{ fontSize: 20, fontWeight: 900 }}>
              {streak} <span style={{ fontSize: 13 }}>{t('daily.days')}</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              background: 'rgba(245, 184, 65, 0.18)',
              color: '#D4921D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trophy size={22} />
          </div>
          <div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
              {t('daily.totalDone')}
            </div>
            <div style={{ fontSize: 20, fontWeight: 900 }}>{totalDaily}</div>
          </div>
        </div>
      </div>

      {/* Monthly Calendar */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, fontSize: 16 }}>
            <CalIcon size={18} color="var(--primary)" />
            {calendar.monthTitle}
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 700 }}>
            +40 🦴
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 6,
            marginBottom: 8,
            textAlign: 'center',
            fontSize: 11.5,
            fontWeight: 800,
            color: 'var(--text-muted)',
          }}
        >
          {weekdays.map((wd) => (
            <div key={wd}>{wd}</div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
          {calendar.cells.map((cell, idx) => {
            if (!cell.day || !cell.dateStr) {
              return <div key={idx} />;
            }
            const done = Boolean(progress.dailyCompleted[cell.dateStr]);
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === todayStr;

            return (
              <button
                key={cell.dateStr}
                disabled={cell.isFuture}
                onClick={() => setSelectedDate(cell.dateStr!)}
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 800,
                  position: 'relative',
                  border: isSelected
                    ? '2px solid var(--primary)'
                    : isToday
                    ? '1.5px dashed var(--primary)'
                    : '1px solid transparent',
                  background: done
                    ? 'rgba(62, 156, 99, 0.16)'
                    : isSelected
                    ? 'var(--surface-muted)'
                    : 'transparent',
                  color: done ? 'var(--success)' : 'var(--text)',
                }}
              >
                <span>{cell.day}</span>
                {done && <Check size={11} strokeWidth={3.2} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Play selected daily puzzle */}
      <button className="btn-primary" onClick={() => onPlayDaily(selectedDate)}>
        <Play size={18} fill="currentColor" />
        {selectedDate === todayStr
          ? `${t('daily.today')}${isSelectedDone ? ` (${t('daily.completedTag')})` : ''}`
          : t('daily.playSelected', { date: selectedDate.slice(5) })}
      </button>

      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>
        {t('daily.rewardNote')}
      </div>
    </div>
  );
};
