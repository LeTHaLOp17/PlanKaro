import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandLogo } from './BrandLogo';
import { useSharedDayPhase } from '../lib/dayPhase';

const SESSION_KEY = 'plankaro_splash_seen_v1';

const PHASE_GLOW = {
  dawn: ['rgba(251,146,60,0.48)', 'rgba(244,63,94,0.38)'],
  day: ['rgba(37,99,235,0.44)', 'rgba(14,165,233,0.38)'],
  dusk: ['rgba(139,92,246,0.48)', 'rgba(244,63,94,0.40)'],
  night: ['rgba(56,189,248,0.42)', 'rgba(147,51,234,0.42)'],
} as const;

/**
 * Luxury iOS Liquid Glass SplashScreen synced to the active IBL sky phase.
 * Plays once per session with a smooth prismatic progress bar & tap-to-skip.
 */
export function SplashScreen() {
  const phase = useSharedDayPhase();
  const [visible, setVisible] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(dismiss, 1650);
    return () => window.clearTimeout(t);
  }, [visible]);

  const [glowA, glowB] = PHASE_GLOW[phase];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pk-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(12px)' }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          role="dialog"
          aria-label="PlanKaro loading screen"
          className="fixed inset-0 z-[10000] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[var(--dl-bg)] px-6"
        >
          {/* Animated ambient IBL light domes */}
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.18, 1], x: [-20, 20, -20], y: [-10, 14, -10] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `radial-gradient(circle, ${glowA} 0%, transparent 68%)` }}
            className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full blur-2xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1.05, 0.92, 1.05], x: [18, -18, 18], y: [14, -12, 14] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: `radial-gradient(circle, ${glowB} 0%, transparent 68%)` }}
            className="pointer-events-none absolute -bottom-24 -right-24 h-[420px] w-[420px] rounded-full blur-2xl"
          />

          {/* Bevelled Liquid Glass emblem card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.84, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="dl-card relative flex flex-col items-center px-10 py-9 text-center sm:px-14 sm:py-11"
          >
            <motion.div
              initial={{ scale: 0.72, rotate: -10, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22, delay: 0.08 }}
            >
              <BrandLogo size={88} />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              className="mt-5 font-serif-display text-[44px] leading-none tracking-tight text-[var(--dl-ink)] sm:text-[52px]"
            >
              Plan<span className="italic text-[#b8862b] dark:text-[#e5c07b]">Karo</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.32 }}
              className="mt-2 text-xs font-medium tracking-wide pk-text-muted sm:text-[13px]"
            >
              Your day, clarified in liquid glass.
            </motion.p>

            {/* Prismatic liquid loading track */}
            <div className="mt-7 h-1.5 w-44 overflow-hidden rounded-full bg-white/30 dark:bg-white/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-[#0066ff] via-[#818cf8] to-[#c89128]"
              />
            </div>

            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ delay: 0.55, duration: 0.4 }}
              className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] pk-text-muted"
            >
              Tap to skip
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
