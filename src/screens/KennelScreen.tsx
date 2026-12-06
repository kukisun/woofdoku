import React, { useState } from 'react';
import { Check, Lock, Palette } from 'lucide-react';
import { BoneIcon, DogAvatar } from '../components/DogAvatar';
import { DOG_BREEDS, DogBreedId } from '../data/dogs';
import { APP_THEMES, ThemeId } from '../data/themes';
import { Language, formatMessage } from '../i18n/translations';
import { soundEngine } from '../utils/audio';
import { hapticMedium, hapticSuccess } from '../utils/haptics';
import { PlayerProgress } from '../utils/storage';

interface KennelScreenProps {
  progress: PlayerProgress;
  onUnlockDog: (id: DogBreedId, price: number) => void;
  onEquipDog: (id: DogBreedId) => void;
  onUnlockTheme: (id: ThemeId, price: number) => void;
  onEquipTheme: (id: ThemeId) => void;
}

export const KennelScreen: React.FC<KennelScreenProps> = ({
  progress,
  onUnlockDog,
  onEquipDog,
  onUnlockTheme,
  onEquipTheme,
}) => {
  const [tab, setTab] = useState<'dogs' | 'themes'>('dogs');
  const lang: Language = progress.settings.language;
  const t = (key: string, params?: Record<string, string | number>) =>
    formatMessage(lang, key, params);

  return (
    <div className="screen-body">
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 900 }}>{t('kennel.title')}</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
          {t('kennel.subtitle')}
        </p>
      </div>

      {/* Sub-tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 8,
          padding: 4,
          borderRadius: 16,
          background: 'var(--surface-muted)',
          border: '1.5px solid var(--border)',
        }}
      >
        <button
          onClick={() => setTab('dogs')}
          style={{
            padding: '10px 8px',
            borderRadius: 12,
            background: tab === 'dogs' ? 'var(--surface)' : 'transparent',
            color: tab === 'dogs' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 800,
            fontSize: 14,
            boxShadow: tab === 'dogs' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
          }}
        >
          🐶 {t('kennel.dogsTab')}
        </button>
        <button
          onClick={() => setTab('themes')}
          style={{
            padding: '10px 8px',
            borderRadius: 12,
            background: tab === 'themes' ? 'var(--surface)' : 'transparent',
            color: tab === 'themes' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 800,
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            boxShadow: tab === 'themes' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
          }}
        >
          <Palette size={15} />
          {t('kennel.themesTab')}
        </button>
      </div>

      {tab === 'dogs' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {DOG_BREEDS.map((dog) => {
            const unlocked = progress.unlockedDogs.includes(dog.id);
            const equipped = progress.equippedDog === dog.id;
            const canAfford = progress.bones >= dog.price;

            return (
              <div
                key={dog.id}
                className="card"
                style={{
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderColor: equipped ? 'var(--primary)' : 'var(--border)',
                  borderWidth: equipped ? 2 : 1.5,
                }}
              >
                <div style={{ marginBottom: 8 }}>
                  <DogAvatar breed={dog.id} size={74} happy={equipped} />
                </div>
                <div style={{ fontWeight: 900, fontSize: 14.5 }}>
                  {lang === 'zh-TW' ? dog.nameZh : dog.nameEn}
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    color: 'var(--text-muted)',
                    lineHeight: 1.35,
                    margin: '4px 0 12px',
                    minHeight: 31,
                  }}
                >
                  {lang === 'zh-TW' ? dog.bioZh : dog.bioEn}
                </div>

                {unlocked ? (
                  <button
                    onClick={() => {
                      onEquipDog(dog.id);
                      soundEngine.playDogPlace();
                      hapticMedium();
                    }}
                    disabled={equipped}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 12,
                      background: equipped ? 'rgba(62, 156, 99, 0.15)' : 'var(--surface-muted)',
                      color: equipped ? 'var(--success)' : 'var(--text)',
                      fontWeight: 800,
                      fontSize: 12.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4,
                      opacity: 1,
                    }}
                  >
                    {equipped && <Check size={14} strokeWidth={3} />}
                    {equipped ? t('kennel.equipped') : t('kennel.equip')}
                  </button>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => {
                      onUnlockDog(dog.id, dog.price);
                      soundEngine.playChime();
                      hapticSuccess();
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: 12,
                      background: canAfford ? 'var(--primary)' : 'var(--surface-muted)',
                      color: canAfford ? 'var(--primary-text)' : 'var(--text-muted)',
                      fontWeight: 800,
                      fontSize: 12.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    {!canAfford && <Lock size={13} />}
                    <span>{dog.price}</span>
                    <BoneIcon size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {APP_THEMES.map((themeItem) => {
            const unlocked = progress.unlockedThemes.includes(themeItem.id);
            const equipped = progress.equippedTheme === themeItem.id;
            const canAfford = progress.bones >= themeItem.price;

            return (
              <div
                key={themeItem.id}
                className="card"
                style={{
                  borderColor: equipped ? 'var(--primary)' : 'var(--border)',
                  borderWidth: equipped ? 2 : 1.5,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                  }}
                >
                  <div style={{ fontWeight: 900, fontSize: 15 }}>
                    {lang === 'zh-TW' ? themeItem.nameZh : themeItem.nameEn}
                  </div>
                  {unlocked ? (
                    <button
                      disabled={equipped}
                      onClick={() => {
                        onEquipTheme(themeItem.id);
                        soundEngine.playChime();
                        hapticMedium();
                      }}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 12,
                        background: equipped
                          ? 'rgba(62, 156, 99, 0.15)'
                          : 'var(--surface-muted)',
                        color: equipped ? 'var(--success)' : 'var(--text)',
                        fontWeight: 800,
                        fontSize: 12.5,
                        opacity: 1,
                      }}
                    >
                      {equipped ? t('kennel.equipped') : t('kennel.applyTheme')}
                    </button>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => {
                        onUnlockTheme(themeItem.id, themeItem.price);
                        soundEngine.playChime();
                        hapticSuccess();
                      }}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 12,
                        background: canAfford ? 'var(--primary)' : 'var(--surface-muted)',
                        color: canAfford ? 'var(--primary-text)' : 'var(--text-muted)',
                        fontWeight: 800,
                        fontSize: 12.5,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      {!canAfford && <Lock size={13} />}
                      <span>{themeItem.price}</span>
                      <BoneIcon size={14} />
                    </button>
                  )}
                </div>

                {/* Color swatches preview */}
                <div
                  style={{
                    display: 'flex',
                    gap: 6,
                    padding: 8,
                    borderRadius: 12,
                    background: themeItem.bg,
                    border: `1.5px solid ${themeItem.border}`,
                  }}
                >
                  {themeItem.regionColors.slice(0, 7).map((col, idx) => (
                    <div
                      key={idx}
                      style={{
                        flex: 1,
                        height: 26,
                        borderRadius: 7,
                        background: col,
                        border: `1.5px solid ${themeItem.regionBorder}`,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
