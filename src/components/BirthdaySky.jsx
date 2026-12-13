import React, { useMemo } from 'react';

const BUNTING_COLORS = ['#82bcf5', '#b8deff', '#f5fbff', '#9aaef0', '#d6ebff'];

export default function BirthdaySky({ chapter }) {
  const isNight = chapter === 13 || chapter === 14;
  const isFinale = chapter === 14;

  const bokehOrbs = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 5) % 94}%`,
        top: `${(i * 29 + 8) % 88}%`,
        size: 70 + ((i * 37) % 130),
        duration: 8 + (i % 6) * 2,
        delay: -(i * 1.1),
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(i * 23 + 3) % 98}%`,
        top: `${(i * 17 + 4) % 92}%`,
        size: 2 + (i % 3) * 1.4,
        duration: 2.2 + (i % 5) * 0.7,
        delay: -(i * 0.5),
      })),
    []
  );

  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 7) % 98}%`,
        color: BUNTING_COLORS[i % BUNTING_COLORS.length],
        duration: 7 + (i % 6) * 1.4,
        delay: -(i * 0.65),
        tilt: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 12)}deg`,
      })),
    []
  );

  return (
    <div className={`birthday-sky ${isNight ? 'is-night' : ''} ${isFinale ? 'is-finale' : ''}`} aria-hidden="true">
      <div className="sky-aurora" />

      {/* Soft dreamy bokeh orbs */}
      {bokehOrbs.map((orb) => (
        <span
          key={orb.id}
          className="sky-bokeh"
          style={{
            left: orb.left,
            top: orb.top,
            width: orb.size,
            height: orb.size,
            animationDuration: `${orb.duration}s`,
            animationDelay: `${orb.delay}s`,
          }}
        />
      ))}

      {/* Twinkling starlight (subtle in day, luminous in night chapters) */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="sky-star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {/* Delicate festive bunting */}
      <svg className="party-bunting" viewBox="0 0 1200 110" preserveAspectRatio="none">
        <path d="M-20 4 Q300 95 600 18 Q900 95 1220 4" fill="none" stroke="rgba(115, 156, 199, 0.45)" strokeWidth="1.6" />
        {Array.from({ length: 22 }, (_, i) => {
          const x = i * 57;
          const y =
            x < 600
              ? 4 + 58 * Math.sin((x / 600) * Math.PI)
              : 18 + 48 * Math.sin(((x - 600) / 600) * Math.PI);
          return (
            <path
              key={i}
              d={`M${x} ${y}l34 0 -17 34Z`}
              fill={BUNTING_COLORS[i % BUNTING_COLORS.length]}
              fillOpacity="0.72"
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="0.9"
            />
          );
        })}
      </svg>

      {/* Gentle falling sparkles / confetti */}
      {confetti.map((c) => (
        <i
          key={c.id}
          className="party-confetti"
          style={{
            left: c.left,
            background: c.color,
            '--delay': `${c.delay}s`,
            '--duration': isFinale ? `${parseFloat(c.duration) * 0.55}s` : `${c.duration}s`,
            '--tilt': c.tilt,
          }}
        />
      ))}

      <div className="party-cloudbank" />
    </div>
  );
}
