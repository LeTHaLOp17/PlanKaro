import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Droplets, Footprints, Moon, Sun, Sunrise, Sunset, Wallet } from 'lucide-react';
import { useSharedDayPhase } from '../lib/dayPhase';

interface IosDynamicIslandProps {
  waterMl: number;
  steps: number;
  monthSpent: number;
}

/**
 * Floating iPhone-style Dynamic Island pill.
 * Compact live time & phase pill that expands smoothly on tap to show today's vitals.
 */
export function IosDynamicIsland({ waterMl, steps, monthSpent }: IosDynamicIslandProps) {
  const [expanded, setExpanded] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const phase = useSharedDayPhase();

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  const PhaseIcon =
    phase === 'night' ? Moon : phase === 'dusk' ? Sunset : phase === 'dawn' ? Sunrise : Sun;
  const timeStr = clock.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <div className="pointer-events-none sticky top-[66px] z-10 flex justify-center lg:top-2.5 lg:z-30">
      <motion.button
        layout
        type="button"
        onClick={() => setExpanded((v) => !v)}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="pointer-events-auto flex flex-col items-center rounded-full bg-[#090d16]/90 px-4 py-1.5 text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.65)] ring-1 ring-white/15 backdrop-blur-2xl"
      >
        <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-wide">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/15">
            <PhaseIcon className="h-2.5 w-2.5 text-[#5ac8fa]" />
          </span>
          <span className="tabular-nums">{timeStr}</span>
          <span className="h-1 w-1 rounded-full bg-[#30d158]" />
          <span className="capitalize text-white/80">{phase}</span>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="flex items-center gap-3 overflow-hidden border-t border-white/12 pt-2 text-[10.5px] font-semibold"
            >
              <span className="inline-flex items-center gap-1 text-[#5ac8fa]">
                <Droplets className="h-3 w-3" /> {waterMl}ml
              </span>
              <span className="inline-flex items-center gap-1 text-[#30d158]">
                <Footprints className="h-3 w-3" /> {steps.toLocaleString('en-IN')}
              </span>
              <span className="inline-flex items-center gap-1 text-[#ffd60a]">
                <Wallet className="h-3 w-3" /> ₹{monthSpent.toLocaleString('en-IN')}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
