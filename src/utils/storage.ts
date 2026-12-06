import { DogBreedId } from '../data/dogs';
import { ThemeId } from '../data/themes';
import { Language } from '../i18n/translations';

export type MarkStyle = 'x' | 'paw';

export interface UserSettings {
  language: Language;
  sound: boolean;
  haptics: boolean;
  autoX: boolean;
  markStyle: MarkStyle;
  relaxedMode: boolean;
  tutorialSeen: boolean;
}

export interface PlayerProgress {
  bones: number;
  completedLevels: Record<number, { bestSeconds: number; mistakes: number }>;
  dailyCompleted: Record<string, { bestSeconds: number }>;
  unlockedDogs: DogBreedId[];
  equippedDog: DogBreedId;
  unlockedThemes: ThemeId[];
  equippedTheme: ThemeId;
  freePlaySolved: number;
  settings: UserSettings;
}

const STORAGE_KEY = 'woofdoku_progress_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  bones: 40,
  completedLevels: {},
  dailyCompleted: {},
  unlockedDogs: ['shiba'],
  equippedDog: 'shiba',
  unlockedThemes: ['cream'],
  equippedTheme: 'cream',
  freePlaySolved: 0,
  settings: {
    language: 'zh-TW',
    sound: true,
    haptics: true,
    autoX: true,
    markStyle: 'x',
    relaxedMode: false,
    tutorialSeen: false,
  },
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      settings: {
        ...DEFAULT_PROGRESS.settings,
        ...(parsed.settings ?? {}),
      },
      unlockedDogs: Array.from(
        new Set<DogBreedId>(['shiba', ...(parsed.unlockedDogs ?? [])])
      ),
      unlockedThemes: Array.from(
        new Set<ThemeId>(['cream', ...(parsed.unlockedThemes ?? [])])
      ),
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in private browsing
  }
}

export function computeDailyStreak(
  dailyCompleted: Record<string, { bestSeconds: number }>,
  todayStr: string
): number {
  const parts = todayStr.split('-').map(Number);
  const cursor = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);

  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;

  // If today isn't solved yet, check streak ending yesterday
  if (!dailyCompleted[fmt(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (dailyCompleted[fmt(cursor)]) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getNextUnfinishedLevel(
  completedLevels: Record<number, { bestSeconds: number; mistakes: number }>,
  totalLevels: number
): number {
  for (let i = 1; i <= totalLevels; i++) {
    if (!completedLevels[i]) return i;
  }
  return totalLevels;
}
