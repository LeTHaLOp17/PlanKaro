import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

export interface PurchaseGoal {
  id: string;
  name: string;
  target: number;
  saved: number;
  color: string;
  emoji: string;
}

interface SavingsJarProps {
  goal: PurchaseGoal;
  burstTick: number;
  customAmount: string;
  onCustomAmountChange: (val: string) => void;
  onTopUp: (delta: number) => void;
  onDelete: () => void;
}

/**
 * Illustrated Glass Savings Jar with double animated water waves, rising bubbles,
 * 3D metallic golden ₹ coins, tilted white sticker label & playful shake on hover.
 */
export function SavingsJar({
  goal: g,
  burstTick,
  customAmount,
  onCustomAmountChange,
  onTopUp,
  onDelete,
}: SavingsJarProps) {
  const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
  const coinCount = Math.min(10, Math.max(0, Math.round((pct / 100) * 10)));
  const waterTop = 28 + (1 - pct / 100) * 94;

  return (
    <div className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-[var(--dl-line)] bg-gradient-to-b from-[var(--dl-surface)] to-[var(--dl-surface-2)] p-4 transition-all hover:border-[#cfd5e6]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--dl-surface-2)] text-lg shadow-sm">
            {g.emoji}
          </span>
          <div>
            <p className="text-sm font-bold text-[var(--dl-ink)]">{g.name}</p>
            <p className="text-[11px] pk-text-muted tabular-nums">
              ₹{g.saved.toLocaleString('en-IN')} / ₹{g.target.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${g.name}`}
          className="rounded-lg p-1 text-[var(--dl-ink-3)] opacity-60 hover:text-[#e5486a] hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Cool Glass Jar Stage */}
      <div
        className="relative flex flex-col items-center justify-center rounded-2xl py-3"
        style={{ background: `linear-gradient(180deg, ${g.color}12 0%, ${g.color}26 100%)` }}
      >
        <AnimatePresence>
          {burstTick > 0 && (
            <motion.div
              key={burstTick}
              initial={{ y: -12, opacity: 1, scale: 1.08, rotate: -15 }}
              animate={{ y: 74, opacity: 0, scale: 0.75, rotate: 210 }}
              transition={{ duration: 0.65, ease: 'easeIn' }}
              className="pointer-events-none absolute top-1 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#b45309] bg-gradient-to-br from-[#fef08a] via-[#facc15] to-[#d97706] text-[11px] font-black text-[#78350f] shadow-md"
            >
              ₹
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          whileHover={{ rotate: [0, -5, 5, -3.5, 3.5, 0], scale: 1.05 }}
          transition={{ duration: 0.55, ease: 'easeInOut' }}
          className="cursor-pointer"
          onClick={() => onTopUp(100)}
          title="Hover to shake · tap to drop +₹100!"
        >
          <svg viewBox="0 0 120 132" className="h-[144px] w-[130px] drop-shadow-sm">
            <defs>
              <clipPath id={`jarClip-${g.id}`}>
                <rect x="22" y="28" width="76" height="94" rx="22" />
              </clipPath>
              <linearGradient id={`coinGold-${g.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="50%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            {/* Matching colored lid */}
            <rect x="28" y="8" width="64" height="14" rx="5" fill={g.color} />
            <rect x="33" y="20" width="54" height="10" rx="3" fill="#e2e8f0" />
            {/* Glass jar shell */}
            <rect
              x="22"
              y="28"
              width="76"
              height="94"
              rx="22"
              fill="rgba(255,255,255,0.9)"
              stroke="#cbd5e1"
              strokeWidth="2.5"
            />
            {/* Animated double water waves + bubbles + metallic 3D coins */}
            <g clipPath={`url(#jarClip-${g.id})`}>
              <motion.path
                d={`M-60 ${waterTop} Q-30 ${waterTop - 6} 0 ${waterTop} T60 ${waterTop} T120 ${waterTop} T180 ${waterTop} V130 H-60 Z`}
                fill={g.color}
                opacity="0.38"
                animate={{ x: [-18, 18, -18] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.path
                d={`M-60 ${waterTop + 3} Q-30 ${waterTop + 9} 0 ${waterTop + 3} T60 ${waterTop + 3} T120 ${waterTop + 3} T180 ${waterTop + 3} V130 H-60 Z`}
                fill={g.color}
                opacity="0.78"
                animate={{ x: [18, -18, 18] }}
                transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut' }}
              />
              {pct > 8 &&
                [42, 62, 80].map((bx, bi) => (
                  <motion.circle
                    key={bx}
                    cx={bx}
                    r={bi % 2 === 0 ? 2.2 : 1.6}
                    fill="#ffffff"
                    animate={{ cy: [118, waterTop + 8], opacity: [0.65, 0] }}
                    transition={{ duration: 2.4 + bi * 0.6, repeat: Infinity, ease: 'easeOut', delay: bi * 0.5 }}
                  />
                ))}
              {/* Stacked 3D golden ₹ coins */}
              {Array.from({ length: coinCount }, (_, ci) => {
                const row = Math.floor(ci / 3);
                const col = ci % 3;
                const cx = 38 + col * 22 + (row % 2 === 0 ? 0 : 2);
                const cy = 113 - row * 10;
                return (
                  <motion.g
                    key={ci}
                    initial={{ scale: 0, y: -14 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 20, delay: ci * 0.03 }}
                  >
                    <ellipse cx={cx} cy={cy + 2.2} rx="10.5" ry="4.8" fill="#b45309" />
                    <ellipse
                      cx={cx}
                      cy={cy}
                      rx="10.5"
                      ry="4.8"
                      fill={`url(#coinGold-${g.id})`}
                      stroke="#ca8a04"
                      strokeWidth="0.8"
                    />
                    <ellipse cx={cx} cy={cy - 0.5} rx="7.8" ry="2.9" fill="none" stroke="#fef9c3" strokeWidth="0.9" opacity="0.85" />
                    <text x={cx} y={cy + 2.2} textAnchor="middle" fontSize="6" fontWeight="900" fill="#78350f">
                      ₹
                    </text>
                  </motion.g>
                );
              })}
            </g>
            {/* Tilted white sticker label */}
            <g transform="translate(60, 68) rotate(-5)">
              <rect x="-29" y="-16" width="58" height="32" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
              <text x="0" y="-2" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0e1530">
                ₹{g.saved.toLocaleString('en-IN')}
              </text>
              <text x="0" y="9" textAnchor="middle" fontSize="7.2" fontWeight="600" fill="#64748b">
                of ₹{g.target.toLocaleString('en-IN')}
              </text>
            </g>
            <line x1="33" y1="42" x2="33" y2="104" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" opacity="0.72" />
          </svg>
        </motion.div>
      </div>

      {/* Thin progress bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span style={{ color: g.color }}>{pct}% saved</span>
          <span className="pk-text-muted tabular-nums">
            {pct >= 100 ? 'Ready to buy! 🎉' : `₹${(g.target - g.saved).toLocaleString('en-IN')} left`}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-line)]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            className="h-full rounded-full"
            style={{ backgroundColor: g.color }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex gap-1.5">
          {[100, 250, 500, 1000].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onTopUp(preset)}
              className="h-7 flex-1 rounded-full bg-[var(--dl-surface)] text-[10.5px] font-bold text-[var(--dl-ink)] shadow-sm transition-colors hover:bg-[#e8ecff] hover:text-[#3451e8]"
            >
              +₹{preset}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min="1"
            placeholder="Custom ₹"
            value={customAmount}
            onChange={(e) => onCustomAmountChange(e.target.value)}
            aria-label={`Custom amount for ${g.name}`}
            className="h-8 min-w-0 flex-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]"
          />
          <button
            type="button"
            onClick={() => {
              const val = Number.parseInt(customAmount, 10);
              if (Number.isFinite(val) && val > 0) {
                onTopUp(val);
                onCustomAmountChange('');
              }
            }}
            className="h-8 rounded-full px-3 text-[11px] font-bold text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: g.color }}
          >
            + Add
          </button>
          <button
            type="button"
            onClick={() => {
              const val = Number.parseInt(customAmount, 10);
              if (Number.isFinite(val) && val > 0) {
                onTopUp(-val);
                onCustomAmountChange('');
              }
            }}
            className="h-8 rounded-full bg-[#ffe8ee] px-2.5 text-[11px] font-bold text-[#e5486a] transition-colors hover:bg-[#ffd4df]"
          >
            −
          </button>
        </div>
      </div>
    </div>
  );
}
