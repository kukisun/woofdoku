import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Calendar, Home, LayoutGrid, Settings, Store } from 'lucide-react';
import { BoneIcon, DogAvatar } from './components/DogAvatar';
import { SettingsModal } from './components/SettingsModal';
import { TutorialModal } from './components/TutorialModal';
import { DogBreedId } from './data/dogs';
import { ThemeId, getThemeById } from './data/themes';
import {
  TOTAL_LEVELS,
  generatePuzzle,
  getDailyPuzzle,
  getLevelMeta,
  getLevelPuzzle,
} from './engine/generator';
import { DifficultyTier, Puzzle } from './engine/types';
import { formatMessage } from './i18n/translations';
import { DailyScreen } from './screens/DailyScreen';
import { GameModeInfo, GameScreen } from './screens/GameScreen';
import { HomeScreen } from './screens/HomeScreen';
import { KennelScreen } from './screens/KennelScreen';
import { LevelsScreen } from './screens/LevelsScreen';
import { soundEngine } from './utils/audio';
import { hapticLight, setHapticsEnabled } from './utils/haptics';
import {
  PlayerProgress,
  UserSettings,
  loadProgress,
  saveProgress,
} from './utils/storage';

type TabId = 'home' | 'levels' | 'daily' | 'kennel';

interface ActiveGame {
  puzzle: Puzzle;
  mode: GameModeInfo;
}

export const App: React.FC = () => {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  const theme = useMemo(
    () => getThemeById(progress.equippedTheme),
    [progress.equippedTheme]
  );

  // Persist progress & sync audio/haptics settings
  useEffect(() => {
    saveProgress(progress);
    soundEngine.enabled = progress.settings.sound;
    setHapticsEnabled(progress.settings.haptics);
  }, [progress]);

  // Apply CSS theme variables & Android StatusBar
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--bg', theme.bg);
    root.setProperty('--surface', theme.surface);
    root.setProperty('--surface-muted', theme.surfaceMuted);
    root.setProperty('--text', theme.text);
    root.setProperty('--text-muted', theme.textMuted);
    root.setProperty('--primary', theme.primary);
    root.setProperty('--primary-text', theme.primaryText);
    root.setProperty('--accent', theme.accent);
    root.setProperty('--border', theme.border);
    root.setProperty('--region-border', theme.regionBorder);
    root.setProperty('--cell-line', theme.cellGridLine);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme.bg);

    StatusBar.setBackgroundColor({ color: theme.bg }).catch(() => {});
    StatusBar.setStyle({ style: theme.isDark ? Style.Dark : Style.Light }).catch(() => {});
  }, [theme]);

  // Android hardware back button handling
  useEffect(() => {
    const listenerPromise = CapApp.addListener('backButton', () => {
      if (tutorialOpen) {
        setTutorialOpen(false);
      } else if (settingsOpen) {
        setSettingsOpen(false);
      } else if (activeGame) {
        setActiveGame(null);
      } else if (activeTab !== 'home') {
        setActiveTab('home');
      } else {
        CapApp.exitApp().catch(() => {});
      }
    });

    return () => {
      listenerPromise.then((h) => h.remove()).catch(() => {});
    };
  }, [tutorialOpen, settingsOpen, activeGame, activeTab]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const maybeShowFirstTutorial = useCallback(() => {
    if (!progress.settings.tutorialSeen) {
      setTutorialOpen(true);
      updateSettings({ tutorialSeen: true });
    }
  }, [progress.settings.tutorialSeen, updateSettings]);

  const startLevel = useCallback(
    (levelNumber: number) => {
      const meta = getLevelMeta(levelNumber);
      const puzzle = getLevelPuzzle(levelNumber);
      const alreadyDone = Boolean(progress.completedLevels[levelNumber]);
      setActiveGame({
        puzzle,
        mode: {
          type: 'level',
          levelNumber,
          rewardBones: alreadyDone ? 5 : meta.rewardBones,
          hasNext: levelNumber < TOTAL_LEVELS,
        },
      });
      maybeShowFirstTutorial();
    },
    [maybeShowFirstTutorial, progress.completedLevels]
  );

  const startDaily = useCallback(
    (dateStr: string) => {
      const puzzle = getDailyPuzzle(dateStr);
      const alreadyDone = Boolean(progress.dailyCompleted[dateStr]);
      setActiveGame({
        puzzle,
        mode: {
          type: 'daily',
          dateStr,
          rewardBones: alreadyDone ? 5 : 40,
        },
      });
      maybeShowFirstTutorial();
    },
    [maybeShowFirstTutorial, progress.dailyCompleted]
  );

  const startFreePlay = useCallback(
    (size: number) => {
      const seed = Math.floor(Math.random() * 0xffffffff) >>> 0;
      const tierMap: Record<number, DifficultyTier> = {
        4: 'puppy',
        5: 'puppy',
        6: 'shiba',
        7: 'corgi',
        8: 'husky',
        9: 'master',
      };
      const rewardMap: Record<number, number> = {
        4: 10,
        5: 12,
        6: 18,
        7: 25,
        8: 35,
        9: 50,
      };
      const puzzle = generatePuzzle(
        size,
        seed,
        `free-${size}-${seed}`,
        tierMap[size] ?? 'corgi'
      );
      setActiveGame({
        puzzle,
        mode: {
          type: 'free',
          size,
          rewardBones: rewardMap[size] ?? 20,
        },
      });
      maybeShowFirstTutorial();
    },
    [maybeShowFirstTutorial]
  );

  const handleWin = useCallback(
    (elapsedSeconds: number, mistakes: number) => {
      if (!activeGame) return;
      const { mode } = activeGame;

      setProgress((prev) => {
        if (mode.type === 'level') {
          const prevRec = prev.completedLevels[mode.levelNumber];
          const bestSeconds = prevRec
            ? Math.min(prevRec.bestSeconds, elapsedSeconds)
            : elapsedSeconds;
          return {
            ...prev,
            bones: prev.bones + mode.rewardBones,
            completedLevels: {
              ...prev.completedLevels,
              [mode.levelNumber]: { bestSeconds, mistakes },
            },
          };
        }

        if (mode.type === 'daily') {
          const prevRec = prev.dailyCompleted[mode.dateStr];
          const bestSeconds = prevRec
            ? Math.min(prevRec.bestSeconds, elapsedSeconds)
            : elapsedSeconds;
          return {
            ...prev,
            bones: prev.bones + mode.rewardBones,
            dailyCompleted: {
              ...prev.dailyCompleted,
              [mode.dateStr]: { bestSeconds },
            },
          };
        }

        return {
          ...prev,
          bones: prev.bones + mode.rewardBones,
          freePlaySolved: prev.freePlaySolved + 1,
        };
      });
    },
    [activeGame]
  );

  const handleReviveCost = useCallback(
    (cost: number): boolean => {
      if (progress.bones < cost) return false;
      setProgress((prev) => ({ ...prev, bones: Math.max(0, prev.bones - cost) }));
      return true;
    },
    [progress.bones]
  );

  const handleNextInGame = useCallback(() => {
    if (!activeGame) return;
    if (activeGame.mode.type === 'level' && activeGame.mode.hasNext) {
      startLevel(activeGame.mode.levelNumber + 1);
    } else if (activeGame.mode.type === 'free') {
      startFreePlay(activeGame.mode.size);
    } else {
      setActiveGame(null);
    }
  }, [activeGame, startFreePlay, startLevel]);

  const handleUnlockDog = useCallback((id: DogBreedId, price: number) => {
    setProgress((prev) => {
      if (prev.bones < price || prev.unlockedDogs.includes(id)) return prev;
      return {
        ...prev,
        bones: prev.bones - price,
        unlockedDogs: [...prev.unlockedDogs, id],
        equippedDog: id,
      };
    });
  }, []);

  const handleEquipDog = useCallback((id: DogBreedId) => {
    setProgress((prev) => ({ ...prev, equippedDog: id }));
  }, []);

  const handleUnlockTheme = useCallback((id: ThemeId, price: number) => {
    setProgress((prev) => {
      if (prev.bones < price || prev.unlockedThemes.includes(id)) return prev;
      return {
        ...prev,
        bones: prev.bones - price,
        unlockedThemes: [...prev.unlockedThemes, id],
        equippedTheme: id,
      };
    });
  }, []);

  const handleEquipTheme = useCallback((id: ThemeId) => {
    setProgress((prev) => ({ ...prev, equippedTheme: id }));
  }, []);

  const lang = progress.settings.language;
  const t = (key: string) => formatMessage(lang, key);

  return (
    <div className="app-shell">
      {activeGame ? (
        <GameScreen
          puzzle={activeGame.puzzle}
          mode={activeGame.mode}
          theme={theme}
          dogBreed={progress.equippedDog}
          settings={progress.settings}
          bones={progress.bones}
          onBack={() => setActiveGame(null)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenTutorial={() => setTutorialOpen(true)}
          onToggleAutoX={() => updateSettings({ autoX: !progress.settings.autoX })}
          onWin={handleWin}
          onReviveCost={handleReviveCost}
          onNext={handleNextInGame}
        />
      ) : (
        <>
          {/* Shared Top Bar for Main Tabs */}
          <div className="top-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <DogAvatar breed={progress.equippedDog} size={34} />
              <span style={{ fontWeight: 900, fontSize: 18 }}>{t('appName')}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className="bones-pill"
                onClick={() => setActiveTab('kennel')}
                aria-label="Bone treats"
              >
                <BoneIcon size={17} />
                <span>{progress.bones}</span>
              </button>
              <button
                className="icon-btn"
                onClick={() => setSettingsOpen(true)}
                aria-label="Settings"
              >
                <Settings size={19} />
              </button>
            </div>
          </div>

          {activeTab === 'home' && (
            <HomeScreen
              progress={progress}
              onPlayLevel={startLevel}
              onPlayDaily={startDaily}
              onPlayFree={startFreePlay}
              onOpenTutorial={() => setTutorialOpen(true)}
            />
          )}
          {activeTab === 'levels' && (
            <LevelsScreen progress={progress} onSelectLevel={startLevel} />
          )}
          {activeTab === 'daily' && (
            <DailyScreen progress={progress} onPlayDaily={startDaily} />
          )}
          {activeTab === 'kennel' && (
            <KennelScreen
              progress={progress}
              onUnlockDog={handleUnlockDog}
              onEquipDog={handleEquipDog}
              onUnlockTheme={handleUnlockTheme}
              onEquipTheme={handleEquipTheme}
            />
          )}

          {/* Bottom Navigation Bar */}
          <nav className="bottom-nav" aria-label="Main navigation">
            {(
              [
                { id: 'home', label: t('nav.home'), Icon: Home },
                { id: 'levels', label: t('nav.levels'), Icon: LayoutGrid },
                { id: 'daily', label: t('nav.daily'), Icon: Calendar },
                { id: 'kennel', label: t('nav.kennel'), Icon: Store },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                className={`nav-item ${activeTab === id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(id);
                  hapticLight();
                }}
              >
                <Icon size={21} strokeWidth={activeTab === id ? 2.6 : 2} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </>
      )}

      <SettingsModal
        open={settingsOpen}
        settings={progress.settings}
        onUpdate={updateSettings}
        onOpenTutorial={() => setTutorialOpen(true)}
        onClose={() => setSettingsOpen(false)}
      />

      <TutorialModal
        open={tutorialOpen}
        lang={lang}
        dogBreed={progress.equippedDog}
        onClose={() => {
          setTutorialOpen(false);
          if (!progress.settings.tutorialSeen) {
            updateSettings({ tutorialSeen: true });
          }
        }}
      />
    </div>
  );
};
