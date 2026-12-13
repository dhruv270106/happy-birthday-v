import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import Mixtape from './components/Mixtape';

import Scene from './components/Scene';
import BirthdaySky from './components/BirthdaySky';
import FairyDustOverlay from './components/FairyDustOverlay';
import {
  InvitationEnvelope,
  BalloonCluster,
  ChocolateBar,
  LoveJar,
  HeartCatchGame,
  MemoryGallery,
  LoveLetterCard,
  PromiseCards,
  ShootingStarStage,
} from './components/SlideVisuals';
import {
  CHAPTER_TITLES,
  BALLOON_WISHES,
  LOVE_NOTES,
  PROMISES,
  CAKE_TOPPINGS,
} from './data/chapters';
import { playChime, playPop, playSparkleChord, playWhoosh } from './utils/soundFx';
import './style.css';
import letter from './letter.txt?raw';

const base = import.meta.env.BASE_URL;

class Boundary extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? <div className="fallback">🧸</div> : this.props.children;
  }
}

function App() {
  const [i, setI] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const [decor, setDecor] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState(false);
  const [zoomIdx, setZoomIdx] = useState(null);
  const [music, setMusic] = useState(() => window.birthdayMelody?.audio.paused === false);
  const [caught, setCaught] = useState([]);

  const audio = useRef(null);
  const enabled = useRef(true);
  const songActive = useRef(false);
  const [listening, setListening] = useState(false);

  function startBackground(event) {
    if (event?.target?.closest?.(".music-btn")) return;
    if (enabled.current && !songActive.current && audio.current?.paused)
      audio.current.play().catch(() => setMusic(false));
  }

  function selectSong(active) {
    songActive.current = active;
    setListening(active);
    if (active) audio.current.pause();
    else startBackground();
  }
  const particles = useRef(null);
  const swipeStart = useRef(null);

  useEffect(() => {
    fetch(base + 'assets/photos.json')
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setPhotos)
      .catch(() => setError(true));

    window.birthdayMelody?.handoff();
    const bg = audio.current = window.birthdayMelody?.audio ?? new Audio(base + 'assets/music/melody.wav');
    setMusic(!bg.paused);
    bg.loop = true;
    bg.volume = 0.35;
    bg.onplaying = () => setMusic(true);
    bg.onpause = () => setMusic(false);
    startBackground();
    const events = ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend'];
    events.forEach(name => window.addEventListener(name, startBackground, true));
    return () => {
      events.forEach(name => window.removeEventListener(name, startBackground, true));
      bg.onplaying = bg.onpause = null;
      bg.pause();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (zoomIdx !== null) {
        if (e.key === 'Escape') setZoomIdx(null);
        else if (e.key === 'ArrowRight' && photos.length) setZoomIdx((z) => (z + 1) % photos.length);
        else if (e.key === 'ArrowLeft' && photos.length) setZoomIdx((z) => (z - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomIdx, photos.length]);

  function burst() {
    if (!particles.current) return;
    gsap.killTweensOf(particles.current.children);
    gsap.fromTo(
      particles.current.children,
      { x: 0, y: 0, opacity: 1, scale: 0.45 },
      {
        x: () => gsap.utils.random(-220, 220),
        y: () => gsap.utils.random(-470, -90),
        rotation: () => gsap.utils.random(-180, 180),
        opacity: 0,
        scale: 1.45,
        duration: 1.5,
        stagger: 0.018,
        ease: 'power2.out',
      }
    );
  }

  function go(n) {
    playChime(520 + n * 18, 0.3, 0.035);
    setI(n);
    setMaxVisited((m) => Math.max(m, n));
    setCount(0);
    setOpen(false);
    setCut(false);
    setCaught([]);
    setZoomIdx(null);
    if (n === 0) setDecor([]);
    if (n === 15) {
      setTimeout(() => {
        burst();
        playSparkleChord();
      }, 150);
    }
  }

  function toggleMusic() {
    enabled.current = audio.current.paused;
    if (enabled.current) startBackground();
    else audio.current.pause();
  }

  const reveal = () => {
    setOpen(true);
    burst();
    if (i === 1 || i === 10 || i === 14) playWhoosh();
    else playSparkleChord();
  };

  const done = [
    true,
    open,
    caught.length === BALLOON_WISHES.length,
    open,
    count >= 5,
    open,
    count >= LOVE_NOTES.length,
    count >= 10,
    true,
    decor.length > 0,
    cut,
    open,
    caught.length === PROMISES.length,
    true,
    open,
    true,
  ][i];

  const show3D = i === 0 || i === 3 || i === 4 || i === 9 || i === 10 || i === 15;
  const sceneKind = i === 9 || i === 10 ? 'cake' : i === 4 ? 'rose' : 'teddy';
  const isNight = i >= 13;

  return (
    <div className={`story-shell ${isNight ? 'is-night-ui' : ''}`}>
      <BirthdaySky chapter={i} />
      <FairyDustOverlay isNight={isNight} />

      <header className="story-header">
        <div className="story-bars" role="navigation" aria-label="Story chapters">
          {CHAPTER_TITLES.map((title, idx) => {
            const state = idx < i ? 'done' : idx === i ? 'active' : 'upcoming';
            const canJump = idx <= maxVisited;
            return (
              <button
                key={title}
                type="button"
                className={`story-seg ${state}`}
                disabled={!canJump}
                onClick={() => canJump && go(idx)}
                aria-label={`Chapter ${idx + 1}: ${title}`}
                title={canJump ? title : undefined}
              >
                <span />
              </button>
            );
          })}
        </div>

        <div className="header-meta">
          <div className="brand-pill">
            <span className="brand-dot" />
            <span>HUBBY ♡ WIFEY</span>
            <span className="chapter-count">{String(i + 1).padStart(2, '0')} / {CHAPTER_TITLES.length}</span>
          </div>

          {listening ? <span className="music-btn">♫ Mixtape</span> : <button type="button" className={`music-btn ${music ? 'is-playing' : ''}`} onClick={toggleMusic}>
            <span className="eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>{music ? 'Music on' : enabled.current ? 'Tap for music' : 'Music off'}</span>
          </button>}
        </div>
      </header>

      <main className="story-main">
        <AnimatePresence mode="wait">
          <motion.section
            key={i}
            className={i === 13 ? 'story-card album' : 'story-card'}
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.985 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="card-head">
              <div className="eyebrow">{i === 13 ? 'FOR VAISHU  ♡  FROM DHRUV' : 'MY LITTLE BLUE WONDERLAND'}</div>
              <h1>{CHAPTER_TITLES[i]}</h1>
            </div>

            <div className="card-body">
              {show3D && (
                <div className={`stage-halo ${i === 0 ? 'has-crest' : ''}`}>
                  {i === 0 && <span className="crest-badge">VAISHU · 20</span>}
                  <Boundary>
                    <Scene
                      kind={sceneKind}
                      open={open}
                      chapter={i}
                      decor={decor}
                      cut={cut}
                      roseCount={i === 4 ? count : 0}
                      onPet={() => {
                        burst();
                        playChime(660, 0.4, 0.05);
                      }}
                    />
                  </Boundary>
                </div>
              )}

              {i === 0 && (
                <div className="slide-panel">
                  <p className="slide-copy">
                    Vaishu, a little world made only for you. Five beautiful years, and a lifetime still to go.
                  </p>
                  <span className="hint-chip">Move cursor or tap teddy to cuddle ♡</span>
                </div>
              )}

              {i === 1 && <InvitationEnvelope open={open} onOpen={reveal} base={base} />}

              {i === 2 && (
                <BalloonCluster
                  wishes={BALLOON_WISHES}
                  popped={caught}
                  onPop={(idx) => {
                    if (!caught.includes(idx)) {
                      playPop();
                      setCaught([...caught, idx]);
                      burst();
                    }
                  }}
                />
              )}

              {i === 3 && (
                <div className="slide-panel">
                  {open ? (
                    <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="slide-copy">
                      Whenever life feels heavy, my arms are always here for you. ♡
                    </motion.p>
                  ) : (
                    <button type="button" className="action" onClick={reveal}>
                      Send me a warm hug 🫂
                    </button>
                  )}
                </div>
              )}

              {i === 4 && (
                <div className="slide-panel">
                  {count < 5 ? (
                    <button
                      type="button"
                      className="action"
                      onClick={() => {
                        const next = count + 1;
                        setCount(next);
                        playChime(523.25 + next * 65, 0.55, 0.05);
                        burst();
                      }}
                    >
                      Bloom a rose ({count}/5) 🌹
                    </button>
                  ) : (
                    <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="slide-copy">
                      Five roses for five beautiful years together. 🌹
                    </motion.p>
                  )}
                </div>
              )}

              {i === 5 && <ChocolateBar open={open} onOpen={reveal} />}

              {i === 6 && (
                <LoveJar
                  notes={LOVE_NOTES}
                  count={count}
                  onPick={() => {
                    const next = count + 1;
                    setCount(next);
                    playChime(587.33 + next * 45, 0.45, 0.045);
                  }}
                />
              )}

              {i === 7 && (
                <HeartCatchGame
                  count={count}
                  onCatch={() => {
                    if (count >= 10) return;
                    setCount(previous => Math.min(10, previous + 1));
                    playChime(520 + (count + 1) * 42, 0.35, 0.045);
                    if (count === 9) playSparkleChord();
                    burst();
                  }}
                />
              )}

              {i === 8 && <MemoryGallery photos={photos} base={base} error={error} onZoom={setZoomIdx} />}

              {i === 9 && (
                <div className="slide-panel">
                  <p className="slide-copy">Choose toppings for your birthday cake.</p>
                  <div className="choices">
                    {CAKE_TOPPINGS.map((v) => {
                      const active = decor.includes(v);
                      return (
                        <button
                          key={v}
                          type="button"
                          className={`topping-chip ${active ? 'is-selected' : ''}`}
                          aria-pressed={active}
                          onClick={() => {
                            playChime(active ? 440 : 660, 0.25, 0.04);
                            setDecor(active ? decor.filter((x) => x !== v) : [...decor, v]);
                          }}
                        >
                          <span>{active ? '✓ ' : '+ '}</span>
                          {v}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {i === 10 && (
                <div className="slide-panel">
                  <p className="slide-copy">Happy 20th Birthday, Vaishu!</p>
                  {!open ? (
                    <button type="button" className="action" onClick={reveal}>
                      Blow out the candles 🕯️
                    </button>
                  ) : !cut ? (
                    <div
                      className="cutzone"
                      onPointerDown={(e) => {
                        swipeStart.current = e.clientX;
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerUp={(e) => {
                        if (swipeStart.current !== null && Math.abs(e.clientX - swipeStart.current) > 28) {
                          setCut(true);
                          playSparkleChord();
                          burst();
                        }
                        swipeStart.current = null;
                      }}
                    >
                      <span className="swipe-hint">⇄ Swipe across to slice</span>
                      <button
                        type="button"
                        className="action"
                        onClick={() => {
                          setCut(true);
                          playSparkleChord();
                          burst();
                        }}
                      >
                        Cut the cake 🍰
                      </button>
                    </div>
                  ) : (
                    <motion.p initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="slide-copy">
                      Happy birthday, my love! Make a sweet wish ♡
                    </motion.p>
                  )}
                </div>
              )}

              {i === 11 && <LoveLetterCard letter={letter} open={open} onOpen={reveal} />}

              {i === 12 && (
                <PromiseCards
                  promises={PROMISES}
                  opened={caught}
                  onOpen={(idx) => {
                    if (!caught.includes(idx)) {
                      const next = [...caught, idx];
                      setCaught(next);
                      playChime(540 + next.length * 50, 0.45, 0.045);
                      burst();
                    }
                  }}
                />
              )}

              {i === 13 && <Mixtape selectSong={selectSong} />}
              {i === 14 && <ShootingStarStage open={open} onWish={reveal} />}

              {i === 15 && (
                <div className="slide-panel finale-panel">
                  <div className="milestone-badge">14 December 2026 · Five Years of Us</div>
                  <p className="slide-copy">
                    In every lifetime, I would still choose you. Forever yours, Dhruv.
                  </p>
                  <button
                    type="button"
                    className="action"
                    onClick={() => {
                      burst();
                      playSparkleChord();
                    }}
                  >
                    Celebrate again ✨
                  </button>
                </div>
              )}
            </div>

            <div className="card-nav">
              <button type="button" className="nav-back" disabled={!i} onClick={() => go(i - 1)}>
                ← Back
              </button>
              <button type="button" className="nav-next" disabled={!done} onClick={() => go((i + 1) % CHAPTER_TITLES.length)}>
                {i === 15 ? 'Relive our story' : i === 0 ? 'Begin your surprise' : 'Next surprise'} ♡
              </button>
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="story-footer">Made with endless love, by your Hubby.</footer>

      <div className="particles" ref={particles} aria-hidden="true">
        {Array.from({ length: 38 }, (_, n) => (
          <span key={n}>{['♡', '✦', '❀'][n % 3]}</span>
        ))}
      </div>

      <AnimatePresence>
        {zoomIdx !== null && photos[zoomIdx] && (
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomIdx(null)}
          >
            <button type="button" className="close" aria-label="Close" onClick={() => setZoomIdx(null)}>
              ×
            </button>
            <button
              type="button"
              className="modal-arrow modal-prev"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                setZoomIdx((zoomIdx - 1 + photos.length) % photos.length);
              }}
            >
              ‹
            </button>
            <motion.div
              className="modal-content"
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={base + photos[zoomIdx].src} alt={photos[zoomIdx].caption} />
              <p>
                {photos[zoomIdx].caption} <span>({zoomIdx + 1}/{photos.length})</span>
              </p>
            </motion.div>
            <button
              type="button"
              className="modal-arrow modal-next"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                setZoomIdx((zoomIdx + 1) % photos.length);
              }}
            >
              ›
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
