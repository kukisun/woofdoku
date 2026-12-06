import React, { useMemo } from 'react';

const COLORS = ['#E07A3C', '#F5B841', '#5EC28A', '#7AB8F5', '#F28AA8', '#B89BF5'];

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        color: COLORS[i % COLORS.length],
        delay: `${(i % 9) * 0.08}s`,
        duration: `${1.8 + (i % 6) * 0.26}s`,
        size: 8 + (i % 5) * 2,
      })),
    []
  );

  if (!active) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.3}px`,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
};
