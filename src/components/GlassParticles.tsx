import { useEffect, useRef } from 'react';
import { useSharedDayPhase } from '../lib/dayPhase';

const PARTICLE_COLORS = {
  dawn: ['rgba(255,160,190,0.45)', 'rgba(255,214,153,0.42)', 'rgba(255,255,255,0.5)'],
  day: ['rgba(56,189,248,0.34)', 'rgba(129,140,248,0.28)', 'rgba(255,255,255,0.48)'],
  dusk: ['rgba(192,132,252,0.38)', 'rgba(251,146,60,0.32)', 'rgba(255,255,255,0.42)'],
  night: ['rgba(96,165,250,0.4)', 'rgba(167,139,250,0.36)', 'rgba(224,231,255,0.55)'],
} as const;

/**
 * Lightweight 60fps ambient HDRI light-mote particle field rendered behind
 * frosted glass cards so refraction & depth feel genuinely alive.
 */
export function GlassParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useSharedDayPhase();
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const count = w < 640 ? 22 : 38;
    const motes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 4.5,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.12 - Math.random() * 0.25,
      idx: i % 3,
      alpha: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    let tick = 0;
    const render = () => {
      raf = requestAnimationFrame(render);
      tick += 0.012;
      ctx.clearRect(0, 0, w, h);

      const palette = PARTICLE_COLORS[phaseRef.current];
      for (const m of motes) {
        m.x += m.vx + Math.sin(tick + m.phase) * 0.14;
        m.y += m.vy;
        if (m.y < -12) {
          m.y = h + 12;
          m.x = Math.random() * w;
        }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;

        const pulse = 0.72 + Math.sin(tick * 1.4 + m.phase) * 0.28;
        ctx.save();
        ctx.globalAlpha = m.alpha * pulse;
        ctx.fillStyle = palette[m.idx];
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
