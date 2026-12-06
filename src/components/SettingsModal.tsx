import React from 'react';
import { BookOpen, Globe, Heart, Sparkles, Vibrate, Volume2, X } from 'lucide-react';
import { Language, formatMessage } from '../i18n/translations';
import { MarkStyle, UserSettings } from '../utils/storage';
import { PawIcon } from './DogAvatar';

interface SettingsModalProps {
  open: boolean;
  settings: UserSettings;
  onUpdate: (patch: Partial<UserSettings>) => void;
  onOpenTutorial: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onUpdate,
  onOpenTutorial,
  onClose,
}) => {
  if (!open) return null;

  const lang = settings.language;
  const t = (key: string) => formatMessage(lang, key);

  const ToggleRow: React.FC<{
    icon: React.ReactNode;
    title: string;
    desc: string;
    checked: boolean;
    onChange: (val: boolean) => void;
  }> = ({ icon, title, desc, checked, onChange }) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '10px 0',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: 'var(--surface-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 14 }}>{title}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.35 }}>
            {desc}
          </div>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`toggle-track ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-thumb" />
      </button>
    </div>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>{t('settings.title')}</h2>
          <button
            className="icon-btn"
            style={{ width: 34, height: 34 }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <ToggleRow
          icon={<Volume2 size={18} />}
          title={t('settings.sound')}
          desc={t('settings.soundDesc')}
          checked={settings.sound}
          onChange={(v) => onUpdate({ sound: v })}
        />

        <ToggleRow
          icon={<Vibrate size={18} />}
          title={t('settings.haptics')}
          desc={t('settings.hapticsDesc')}
          checked={settings.haptics}
          onChange={(v) => onUpdate({ haptics: v })}
        />

        <ToggleRow
          icon={<Sparkles size={18} />}
          title={t('settings.autoX')}
          desc={t('settings.autoXDesc')}
          checked={settings.autoX}
          onChange={(v) => onUpdate({ autoX: v })}
        />

        <ToggleRow
          icon={<Heart size={18} />}
          title={t('settings.relaxedMode')}
          desc={t('settings.relaxedModeDesc')}
          checked={settings.relaxedMode}
          onChange={(v) => onUpdate({ relaxedMode: v })}
        />

        {/* Mark Style */}
        <div style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8 }}>
            {t('settings.markStyle')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(['x', 'paw'] as MarkStyle[]).map((style) => {
              const active = settings.markStyle === style;
              return (
                <button
                  key={style}
                  onClick={() => onUpdate({ markStyle: style })}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                    background: active ? 'rgba(224, 122, 60, 0.14)' : 'var(--surface-muted)',
                    color: active ? 'var(--primary)' : 'var(--text)',
                    fontWeight: 800,
                    fontSize: 13,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  {style === 'x' ? <X size={15} strokeWidth={3} /> : <PawIcon size={15} />}
                  {style === 'x' ? t('settings.markX') : t('settings.markPaw')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 800,
              fontSize: 14,
              marginBottom: 8,
            }}
          >
            <Globe size={16} color="var(--primary)" />
            {t('settings.language')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {(
              [
                { id: 'zh-TW', label: '繁體中文' },
                { id: 'en', label: 'English' },
              ] as Array<{ id: Language; label: string }>
            ).map((opt) => {
              const active = settings.language === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => onUpdate({ language: opt.id })}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                    background: active ? 'rgba(224, 122, 60, 0.14)' : 'var(--surface-muted)',
                    color: active ? 'var(--primary)' : 'var(--text)',
                    fontWeight: 800,
                    fontSize: 13,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
          <button
            className="btn-secondary"
            onClick={() => {
              onClose();
              onOpenTutorial();
            }}
          >
            <BookOpen size={16} />
            {t('settings.showTutorial')}
          </button>
          <button className="btn-primary" onClick={onClose}>
            {t('settings.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
