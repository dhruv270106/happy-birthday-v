import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* 1. Photorealistic Pearl-Blue Wax-Sealed Envelope (Chapter 1) */
export function InvitationEnvelope({ open, onOpen, base = './' }) {
  return (
    <div className="env-stage">
      <div
        className={`env-real-wrap ${open ? 'is-open' : ''}`}
        onClick={!open ? onOpen : undefined}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (!open && (e.key === 'Enter' || e.key === ' ')) onOpen();
        }}
      >
        <motion.div
          className="env-real-photo-card"
          animate={open ? { y: 36, scale: 0.94, opacity: 0.45, rotateX: 12 } : { y: 0, scale: 1, opacity: 1, rotateX: 0 }}
          transition={{ type: 'spring', stiffness: 170, damping: 20 }}
        >
          <img
            src={`${base}assets/generated/envelope-real.jpg`}
            alt="Blue wax-sealed invitation envelope"
            className="env-real-img"
          />
        </motion.div>

        <AnimatePresence>
          {open && (
            <motion.div
              className="env-opened-card"
              initial={{ y: 38, scale: 0.84, opacity: 0 }}
              animate={{ y: -10, scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 190, damping: 18 }}
            >
              <div className="env-gold-inner">
                <span className="env-card-tag">FOR VAISHU ♡</span>
                <p>
                  You are invited to a little celebration of everything that makes you, you.
                  <br />
                  <em>— With all my love, your Hubby</em>
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {!open && (
        <button type="button" className="action" onClick={onOpen}>
          Break the seal & open invitation ♡
        </button>
      )}
    </div>
  );
}

/* 2. Glossy Floating Pearlescent Balloons (Chapter 2) */
const BALLOON_PALETTE = [
  ['#b8e0ff', '#4b8fe2'],
  ['#d4ecff', '#5d9ce8'],
  ['#ffd9e9', '#e57ca8'],
  ['#c3d9ff', '#5a82dc'],
  ['#def3ff', '#5ba7df'],
];

export function BalloonCluster({ wishes, popped, onPop }) {
  return (
    <div className="balloon-stage">
      <p className="slide-copy">Pop all five balloons for your birthday wishes!</p>
      <div className="balloons-row">
        {wishes.map((wish, idx) => {
          const isPopped = popped.includes(idx);
          const [light, dark] = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];
          return (
            <div key={wish} className="balloon-slot">
              <AnimatePresence mode="wait">
                {!isPopped ? (
                  <motion.button
                    key="balloon"
                    type="button"
                    className="balloon-btn"
                    onClick={() => onPop(idx)}
                    animate={{
                      y: [0, -9 - (idx % 2) * 4, 0],
                      rotate: [idx % 2 ? -2.2 : 2.2, idx % 2 ? 2.2 : -2.2, idx % 2 ? -2.2 : 2.2],
                    }}
                    transition={{ repeat: Infinity, duration: 2.7 + idx * 0.25, ease: 'easeInOut' }}
                    whileHover={{ scale: 1.09 }}
                    whileTap={{ scale: 0.85 }}
                    aria-label={`Pop balloon ${idx + 1}`}
                  >
                    <svg viewBox="0 0 80 124" className="balloon-svg">
                      <defs>
                        <radialGradient id={`bGrad-${idx}`} cx="32%" cy="28%" r="68%">
                          <stop offset="0%" stopColor="#ffffff" />
                          <stop offset="28%" stopColor={light} />
                          <stop offset="100%" stopColor={dark} />
                        </radialGradient>
                      </defs>
                      <path d="M40 86 Q34 102 43 114 T38 124" fill="none" stroke="#85aad4" strokeWidth="1.5" />
                      <ellipse cx="40" cy="44" rx="30" ry="37" fill={`url(#bGrad-${idx})`} />
                      <ellipse cx="29" cy="27" rx="6" ry="12" transform="rotate(-22 29 27)" fill="rgba(255,255,255,0.68)" />
                      <path d="M36 80 L44 80 L40 86 Z" fill={dark} />
                    </svg>
                  </motion.button>
                ) : (
                  <motion.div
                    key="wish"
                    className="wish-pill"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  >
                    <span className="wish-sparkle">✦</span>
                    <span>{wish}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 3. Realistic Peelable Dairy Milk Silk Bubbly Chocolate Bar (Chapter 5) */
export function ChocolateBar({ open, onOpen }) {
  return (
    <div className="choco-stage">
      <div
        className="choco-bar"
        onClick={!open ? onOpen : undefined}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (!open && (e.key === 'Enter' || e.key === ' ')) onOpen();
        }}
        aria-label="Unwrap Dairy Milk Silk Bubbly"
      >
        <div className="choco-inner">
          {Array.from({ length: 8 }, (_, idx) => (
            <div key={idx} className="choco-bubble">
              <span className="choco-shine" />
            </div>
          ))}
        </div>

        <motion.div
          className="choco-foil"
          initial={false}
          animate={open ? { x: '75%', rotate: 7, opacity: 0.92 } : { x: '0%', rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 18 }}
        >
          <div className="foil-gold-trim" />
          <div className="foil-label">
            <small>Cadbury</small>
            <strong>Dairy Milk</strong>
            <span>SILK BUBBLY</span>
          </div>
          <div className="foil-gold-trim" />
        </motion.div>
      </div>
      <p className="slide-copy">
        {open ? 'For the sweetest girl in my world. ♡' : 'Tap the wrapper to unwrap your favourite chocolate.'}
      </p>
    </div>
  );
}

/* 4. Illuminated Firefly Glass Mason Jar of Love Notes (Chapter 6) */
export function LoveJar({ notes, count, onPick }) {
  const remaining = Math.max(0, notes.length - count);
  return (
    <div className="jar-stage">
      <div className="jar-visual">
        <div className="jar-lid" />
        <div className="jar-ribbon">
          <span>LOVE NOTES</span>
        </div>
        <div className="jar-glass">
          <span className="jar-firefly f1" />
          <span className="jar-firefly f2" />
          <span className="jar-firefly f3" />
          {Array.from({ length: remaining }, (_, idx) => (
            <motion.div
              key={idx}
              className="jar-scroll"
              style={{
                left: `${15 + (idx % 3) * 24}%`,
                bottom: `${10 + Math.floor(idx / 3) * 24}px`,
                rotate: `${(idx % 2 ? 1 : -1) * (10 + idx * 4)}deg`,
              }}
              animate={{ y: [0, -2.5, 0] }}
              transition={{ repeat: Infinity, duration: 2.5 + idx * 0.2 }}
            >
              ♡
            </motion.div>
          ))}
          <div className="jar-highlight" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {count > 0 && (
          <motion.div
            key={count}
            className="note-card"
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <span className="note-num">Note {count} of {notes.length}</span>
            <p>{notes[count - 1]}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {count < notes.length && (
        <button type="button" className="action" onClick={onPick}>
          Pick a love note ({count}/{notes.length})
        </button>
      )}
    </div>
  );
}

/* 5. Floating Crystal Hearts Mini-Game (Chapter 7) */
export function HeartCatchGame({ count, onCatch }) {
  const done = count >= 10;
  return (
    <div className="heart-game-wrap">
      <div className="heart-meter">
        <span>Tap any heart, even the same one!</span>
        <strong aria-live="polite" style={{whiteSpace:"nowrap"}}>{count} / 10</strong>
      </div>
      <div className="game-arena">
        {Array.from({ length: 10 }, (_, idx) => {
          const left = 7 + (idx % 5) * 19;
          const top = 16 + Math.floor(idx / 5) * 44;
          return (
            <AnimatePresence key={idx}>
              {!done && (
                <motion.button
                  type="button"
                  className="floating-heart-btn"
                  style={{ left: `${left}%`, top: `${top}%` }}
                  animate={{
                    y: [0, -12, 4, 0],
                    x: [0, idx % 2 ? 6 : -6, 0],
                    scale: [1, 1.08, 1],
                  }}
                  transition={{ repeat: Infinity, duration: 2.1 + idx * 0.14, ease: 'easeInOut' }}
                  exit={{ scale: 1.8, opacity: 0 }}
                  whileTap={{ scale: 0.7 }}
                  disabled={done}
                  onClick={onCatch}
                  aria-label={`Catch heart ${idx + 1}`}
                >
                  <svg viewBox="0 0 32 30" className="heart-svg">
                    <defs>
                      <linearGradient id={`hGrad-${idx}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#94ceff" />
                        <stop offset="100%" stopColor="#3c7dd9" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M16 28 C16 28 2 18 2 9.5 C2 5 5.6 1.5 10 1.5 C12.8 1.5 15 3 16 5 C17 3 19.2 1.5 22 1.5 C26.4 1.5 30 5 30 9.5 C30 18 16 28 16 28 Z"
                      fill={`url(#hGrad-${idx})`}
                    />
                    <ellipse cx="9.5" cy="7.5" rx="2.5" ry="1.4" transform="rotate(-30 9.5 7.5)" fill="rgba(255,255,255,0.7)" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>
          );
        })}
        {done && (
          <motion.div className="game-complete-banner" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            You caught my whole heart! ♡
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* 6. Zero-Crop 3D Stacked Polaroid Deck (Chapter 8 - NEVER crops any image!) */
export function MemoryGallery({ photos, base, error, onZoom }) {
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);

  if (error) return <p className="slide-copy">Photo list could not load.</p>;
  if (!photos.length) return <p className="slide-copy">Loading our memories...</p>;

  const current = photos[idx];
  const step = (delta) => {
    setDir(delta);
    setIdx((prev) => (prev + delta + photos.length) % photos.length);
  };

  return (
    <div className="gallery-carousel">
      <p className="slide-copy">
        From our first proposal and first kiss to our first outing — every memory is precious.
      </p>

      <div className="polaroid-stage">
        <button type="button" className="carousel-arrow" onClick={() => step(-1)} aria-label="Previous memory">
          ‹
        </button>

        <div className="polaroid-deck">
          <div className="deck-ghost deck-ghost-1" aria-hidden="true" />
          <div className="deck-ghost deck-ghost-2" aria-hidden="true" />

          <AnimatePresence mode="wait" custom={dir}>
            <motion.button
              key={current.src}
              type="button"
              className="polaroid-card"
              onClick={() => onZoom(idx)}
              custom={dir}
              initial={{ opacity: 0, x: dir > 0 ? 52 : -52, rotate: dir > 0 ? 4 : -4 }}
              animate={{ opacity: 1, x: 0, rotate: -0.8 }}
              exit={{ opacity: 0, x: dir > 0 ? -52 : 52, rotate: dir > 0 ? -4 : 4 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -45) step(1);
                else if (info.offset.x > 45) step(-1);
              }}
            >
              <div className="polaroid-img-wrap">
                {/* Blurred ambient fill behind + crisp uncropped contain foreground */}
                <img src={base + current.src} alt="" aria-hidden="true" className="polaroid-ambient" />
                <img src={base + current.src} alt={current.caption} className="polaroid-main-img" />
              </div>
              <div className="polaroid-caption">
                <span>{current.caption}</span>
                <small>{idx + 1} / {photos.length} · Tap for full view</small>
              </div>
            </motion.button>
          </AnimatePresence>
        </div>

        <button type="button" className="carousel-arrow" onClick={() => step(1)} aria-label="Next memory">
          ›
        </button>
      </div>

      <div className="thumb-strip" role="tablist" aria-label="Memory thumbnails">
        {photos.map((p, n) => (
          <button
            key={p.src}
            type="button"
            className={`thumb-dot ${n === idx ? 'is-active' : ''}`}
            onClick={() => {
              setDir(n >= idx ? 1 : -1);
              setIdx(n);
            }}
            aria-label={`Memory ${n + 1}: ${p.caption}`}
          >
            <img src={base + p.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* 7. Self-Contained Parchment Love Letter (Chapter 11) */
export function LoveLetterCard({ letter, open, onOpen }) {
  return (
    <div className="letter-stage">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.div
            key="sealed"
            className="letter-sealed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
          >
            <div className="sealed-paper-preview">
              <span className="sealed-badge">WITH LOVE · FROM DHRUV</span>
              <p>A handwritten note waiting just for you, Vaishu.</p>
              <button type="button" className="action" onClick={onOpen}>
                Open my love letter ♡
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="opened"
            className="letter-sheet"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          >
            <div className="letter-scroll-area">
              <p>{letter}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* 8. Wax-Sealed Keepsake Promise Cards (Chapter 12) */
export function PromiseCards({ promises, opened, onOpen }) {
  return (
    <div className="promises-grid">
      {promises.map((text, idx) => {
        const isOpen = opened.includes(idx);
        return (
          <motion.button
            key={text}
            type="button"
            className={`promise-card ${isOpen ? 'is-open' : ''}`}
            onClick={() => onOpen(idx)}
            whileTap={{ scale: 0.97 }}
            layout
          >
            {isOpen ? (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {text}
              </motion.span>
            ) : (
              <span className="promise-locked">
                <i className="promise-seal">♡</i> Promise {idx + 1} · Tap to reveal
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

/* 9. Interactive Cosmic Sky Dome & Shooting Star (Chapter 13) */
export function ShootingStarStage({ open, onWish }) {
  const [extraShots, setExtraShots] = useState(0);

  const handleSkyClick = () => {
    if (!open) onWish();
    else setExtraShots((s) => s + 1);
  };

  return (
    <div className="wish-stage">
      <div className={`night-wish-box ${open ? 'is-lit' : ''}`} onClick={handleSkyClick} role="button" tabIndex={0}>
        <div className="mini-stars">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 29 + 8) % 92}%`, top: `${(i * 19 + 10) % 82}%` }} />
          ))}
        </div>
        {open && (
          <motion.div
            key={extraShots}
            className="shooting-star"
            initial={{ x: '-20%', y: '75%', opacity: 0 }}
            animate={{ x: '130%', y: '-25%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.45, ease: 'easeOut' }}
          >
            <span className="star-head">✦</span>
          </motion.div>
        )}
        <p className="wish-text">
          {open ? 'May every beautiful dream of yours come true. ✦' : 'Close your eyes, make a wish, and send it to the stars.'}
        </p>
      </div>
      {!open ? (
        <button type="button" className="action" onClick={onWish}>
          Make a secret wish ✦
        </button>
      ) : (
        <span className="hint-chip is-night-chip">Tap the sky to send another shooting star ✦</span>
      )}
    </div>
  );
}
