import React, { useEffect, useRef } from 'react';

export default function FairyDustOverlay({ isNight }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const particles = [];
    let rafId = null;

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    const spawn = (x, y, count = 2) => {
      for (let i = 0; i < count; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -0.4 - Math.random() * 0.9,
          size: 1.8 + Math.random() * 2.8,
          life: 1,
          gold: Math.random() > 0.68,
        });
      }
      if (particles.length > 90) particles.splice(0, particles.length - 90);
    };

    const onMove = (e) => {
      if (Math.random() > 0.45) spawn(e.clientX, e.clientY, 1);
    };
    const onDown = (e) => {
      spawn(e.clientX, e.clientY, 6);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.025;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life * 0.78;
        ctx.fillStyle = p.gold ? '#ffe49e' : isNight ? '#bde0ff' : '#ffffff';
        ctx.shadowColor = p.gold ? '#ffd166' : '#73b8ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [isNight]);

  return <canvas ref={canvasRef} className="fairy-dust-canvas" aria-hidden="true" />;
}
