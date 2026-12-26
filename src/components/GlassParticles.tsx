import { useEffect, useRef } from 'react';
import { useSharedDayPhase } from '../lib/dayPhase';

const PARTICLE_COLORS = {
  dawn: [
    ['rgba(251,113,133,0.68)', 'rgba(251,113,133,0)'],
    ['rgba(251,191,36,0.58)', 'rgba(251,191,36,0)'],
    ['rgba(255,255,255,0.72)', 'rgba(255,255,255,0)'],
  ],
  day: [
    ['rgba(37,99,235,0.62)', 'rgba(37,99,235,0)'],
    ['rgba(124,58,237,0.56)', 'rgba(124,58,237,0)'],
    ['rgba(14,165,233,0.58)', 'rgba(14,165,233,0)'],
  ],
  dusk: [
    ['rgba(139,92,246,0.64)', 'rgba(139,92,246,0)'],
    ['rgba(244,63,94,0.56)', 'rgba(244,63,94,0)'],
    ['rgba(251,191,36,0.50)', 'rgba(251,191,36,0)'],
  ],
  night: [
    ['rgba(56,189,248,0.62)', 'rgba(56,189,248,0)'],
    ['rgba(147,51,234,0.58)', 'rgba(147,51,234,0)'],
    ['rgba(167,139,250,0.52)', 'rgba(167,139,250,0)'],
  ],
} as const;

/**
 * Lightweight 60fps ambient HDRI bokeh orb field rendered behind
 * transparent frosted glass cards so refraction & depth feel alive.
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

    const count = w < 640 ? 18 : 28;
    const motes = Array.from({ length: count }, (_, i) => {
      const isLargeOrb = i % 5 === 0;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: isLargeOrb ? 34 + Math.random() * 34 : 10 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -0.10 - Math.random() * 0.22,
        idx: i % 3,
        alpha: isLargeOrb ? 0.34 + Math.random() * 0.2 : 0.42 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let raf = 0;
    let tick = 0;
    const render = () => {
      raf = requestAnimationFrame(render);
      tick += 0.011;
      ctx.clearRect(0, 0, w, h);

      const palette = PARTICLE_COLORS[phaseRef.current];
      for (const m of motes) {
        m.x += m.vx + Math.sin(tick + m.phase) * 0.16;
        m.y += m.vy;
        const pad = m.r + 12;
        if (m.y < -pad) {
          m.y = h + pad;
          m.x = Math.random() * w;
        }
        if (m.x < -pad) m.x = w + pad;
        if (m.x > w + pad) m.x = -pad;

        const pulse = 0.78 + Math.sin(tick * 1.2 + m.phase) * 0.22;
        const [inner, outer] = palette[m.idx];
        const grad = ctx.createRadialGradient(m.x, m.y, m.r * 0.08, m.x, m.y, m.r);
        grad.addColorStop(0, inner);
        grad.addColorStop(1, outer);

        ctx.save();
        ctx.globalAlpha = m.alpha * pulse;
        ctx.fillStyle = grad;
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
