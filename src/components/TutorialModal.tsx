import React, { useState } from 'react';
import { X } from 'lucide-react';
import { DogBreedId } from '../data/dogs';
import { Language, formatMessage } from '../i18n/translations';
import { DogAvatar } from './DogAvatar';

interface TutorialModalProps {
  open: boolean;
  lang: Language;
  dogBreed: DogBreedId;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  open,
  lang,
  dogBreed,
  onClose,
}) => {
  const [step, setStep] = useState(0);

  if (!open) return null;

  const t = (key: string) => formatMessage(lang, key);

  const steps = [
    {
      title: t('tutorial.step1Title'),
      desc: t('tutorial.step1Desc'),
      visual: (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 44px)',
            gap: 2,
            padding: 6,
            borderRadius: 14,
            background: '#432D20',
          }}
        >
          {[
            { bg: '#FFD8BE', dog: false },
            { bg: '#FFD8BE', dog: true },
            { bg: '#C8E7FF', dog: false },
            { bg: '#C8E7FF', dog: false },
            { bg: '#CDEAC0', dog: false },
            { bg: '#CDEAC0', dog: false },
            { bg: '#C8E7FF', dog: false },
            { bg: '#C8E7FF', dog: true },
            { bg: '#CDEAC0', dog: true },
            { bg: '#FFF0B3', dog: false },
            { bg: '#FFF0B3', dog: false },
            { bg: '#FFF0B3', dog: false },
            { bg: '#FFF0B3', dog: false },
            { bg: '#FFF0B3', dog: false },
            { bg: '#FFF0B3', dog: true },
            { bg: '#FFF0B3', dog: false },
          ].map((c, idx) => (
            <div
              key={idx}
              style={{
                width: 44,
                height: 44,
                background: c.bg,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {c.dog && <DogAvatar breed={dogBreed} size={34} />}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: t('tutorial.step2Title'),
      desc: t('tutorial.step2Desc'),
      visual: (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 52px)',
            gap: 4,
            padding: 8,
            borderRadius: 16,
            background: 'var(--surface-muted)',
            border: '1.5px solid var(--border)',
          }}
        >
          {Array.from({ length: 9 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                background: i === 4 ? '#FFD8BE' : 'rgba(226, 83, 83, 0.14)',
                border:
                  i === 4
                    ? '2px solid #E07A3C'
                    : '1.5px dashed rgba(226, 83, 83, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D64545',
              }}
            >
              {i === 4 ? (
                <DogAvatar breed={dogBreed} size={40} />
              ) : (
                <X size={20} strokeWidth={2.8} />
              )}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: t('tutorial.step3Title'),
      desc: t('tutorial.step3Desc'),
      visual: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#C8E7FF',
              border: '2px solid #432D20',
            }}
          />
          <span style={{ fontWeight: 800, color: 'var(--text-muted)' }}>→</span>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#C8E7FF',
              border: '2px solid #432D20',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#432D20',
            }}
          >
            <X size={24} strokeWidth={3} />
          </div>
          <span style={{ fontWeight: 800, color: 'var(--text-muted)' }}>→</span>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: '#C8E7FF',
              border: '2px solid #432D20',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DogAvatar breed={dogBreed} size={44} happy />
          </div>
        </div>
      ),
    },
  ];

  const current = steps[step];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 900 }}>
            {t('tutorial.title')}
          </h2>
          <button
            className="icon-btn"
            style={{ width: 34, height: 34 }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '14px 0 18px',
          }}
        >
          {current.visual}
        </div>

        <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800, textAlign: 'center' }}>
          {current.title}
        </h3>
        <p
          style={{
            margin: '0 0 18px',
            fontSize: 14,
            lineHeight: 1.55,
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          {current.desc}
        </p>

        {/* Step dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 18 }}>
          {steps.map((_, idx) => (
            <div
              key={idx}
              style={{
                width: idx === step ? 22 : 8,
                height: 8,
                borderRadius: 99,
                background: idx === step ? 'var(--primary)' : 'var(--border)',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {step > 0 && (
            <button
              className="btn-secondary"
              style={{ flex: 1 }}
              onClick={() => setStep((s) => s - 1)}
            >
              {t('tutorial.prev')}
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              className="btn-primary"
              style={{ flex: 2 }}
              onClick={() => setStep((s) => s + 1)}
            >
              {t('tutorial.next')}
            </button>
          ) : (
            <button
              className="btn-primary"
              style={{ flex: 2 }}
              onClick={() => {
                setStep(0);
                onClose();
              }}
            >
              {t('tutorial.start')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
