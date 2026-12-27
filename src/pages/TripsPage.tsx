import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Luggage,
  MapPin,
  Plane,
  Plus,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { PackingCategory, PurchaseItem, TabKey, Trip } from '../types';

interface AccountOption {
  id: string;
  name: string;
  balance: number;
  color: string;
}

type PurchaseFilter = 'all' | 'pending' | 'bought' | 'need' | 'want';

function loadSavedAccounts(): AccountOption[] {
  try {
    const raw = localStorage.getItem('plankaro_accounts_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as AccountOption[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage parse failures
  }
  return [
    { id: 'acc-1', name: 'Primary Savings', balance: 15000, color: '#3451e8' },
    { id: 'acc-2', name: 'UPI / Everyday', balance: 5000, color: '#0e9f6e' },
    { id: 'acc-3', name: 'Emergency Savings', balance: 25000, color: '#7c5cff' },
  ];
}

function daysUntilTrip(dateIso: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(`${dateIso}T00:00:00`).getTime();
  return Math.max(0, Math.round((target - today) / 86_400_000));
}

function monthStamp(dateIso: string): string {
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return 'SOON';
  return d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase();
}

function dayStamp(dateIso: string): string {
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '--';
  return String(d.getDate()).padStart(2, '0');
}

function pickPurchaseEmoji(title: string, priority: 'need' | 'want'): string {
  const t = title.toLowerCase();
  if (t.includes('shoe') || t.includes('sneak')) return '👟';
  if (t.includes('bag') || t.includes('pack') || t.includes('luggage')) return '🎒';
  if (t.includes('phone') || t.includes('charger') || t.includes('cable')) return '🔌';
  if (t.includes('headphone') || t.includes('earbud') || t.includes('audio')) return '🎧';
  if (t.includes('shirt') || t.includes('jacket') || t.includes('cloth') || t.includes('hoodie')) return '👕';
  if (t.includes('sunscreen') || t.includes('cream') || t.includes('skin')) return '🧴';
  if (t.includes('book') || t.includes('note')) return '📚';
  if (t.includes('med') || t.includes('vitamin') || t.includes('protein')) return '💊';
  if (t.includes('watch')) return '⌚';
  if (t.includes('bottle') || t.includes('flask')) return '🧴';
  if (t.includes('camera') || t.includes('tripod')) return '📷';
  return priority === 'need' ? '🛒' : '✨';
}

/* ── Animated Destination Postcard Artwork (safe local transforms) ───────── */
function PostcardScene({ variant }: { variant: 0 | 1 | 2 }) {
  if (variant === 0) {
    // Sunny Beach & Swaying Palm
    return (
      <svg viewBox="0 0 420 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pc-beach-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="65%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#bae6fd" />
          </linearGradient>
          <linearGradient id="pc-beach-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#pc-beach-sky)" />
        {/* Sun halo */}
        <g transform="translate(320, 56)">
          <motion.circle
            r="34"
            fill="#fde68a"
            opacity="0.28"
            animate={{ r: [32, 42, 32] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle r="20" fill="#fef08a" />
        </g>
        {/* Drifting cloud */}
        <motion.g
          animate={{ x: [0, 32, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          opacity="0.9"
        >
          <g transform="translate(76, 42)">
            <ellipse cx="0" cy="0" rx="28" ry="11" fill="#ffffff" />
            <circle cx="-12" cy="-6" r="10" fill="#ffffff" />
            <circle cx="8" cy="-8" r="12" fill="#ffffff" />
          </g>
        </motion.g>
        {/* Gliding plane */}
        <motion.g
          animate={{ x: [-20, 38], y: [0, -6, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        >
          <g transform="translate(185, 36)">
            <path d="M-12 2 L12 -3 L16 0 L-8 6 Z" fill="#ffffff" opacity="0.92" />
            <path d="M-2 -1 L4 -7 L8 -1 Z" fill="#e0f2fe" />
            <line x1="-14" y1="3" x2="-46" y2="9" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
          </g>
        </motion.g>
        {/* Distant hills */}
        <path d="M0 120 Q90 88 180 116 T420 112 L420 180 L0 180 Z" fill="#7dd3fc" opacity="0.6" />
        {/* Ocean waves */}
        <motion.path
          d="M-20 128 Q40 120 100 128 T220 128 T340 128 T460 128 L460 180 L-20 180 Z"
          fill="url(#pc-beach-sea)"
          animate={{ x: [0, 18, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        {/* Golden beach arc */}
        <path d="M0 144 Q140 126 270 156 T420 148 L420 180 L0 180 Z" fill="#fcd34d" />
        <path d="M0 156 Q160 140 310 168 L420 162 L420 180 L0 180 Z" fill="#fbbf24" opacity="0.65" />
        {/* Swaying Palm Tree */}
        <g transform="translate(68, 152)">
          <motion.g
            animate={{ rotate: [-3, 3.5, -3] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '0px 0px', transformBox: 'fill-box' }}
          >
            <path d="M-4 0 Q-12 -38 2 -68 Q8 -70 10 -66 Q-2 -34 4 0 Z" fill="#78350f" />
            <g transform="translate(4, -67)">
              <path d="M0 0 Q-28 -14 -44 6 Q-24 -2 0 4 Z" fill="#059669" />
              <path d="M0 0 Q-18 -28 -36 -20 Q-14 -14 0 2 Z" fill="#10b981" />
              <path d="M0 0 Q20 -26 42 -12 Q18 -8 0 2 Z" fill="#047857" />
              <path d="M0 0 Q30 -4 44 18 Q22 2 0 4 Z" fill="#10b981" />
              <circle cx="-4" cy="5" r="4" fill="#92400e" />
              <circle cx="4" cy="6" r="4" fill="#78350f" />
            </g>
          </motion.g>
        </g>
        {/* Sailboat */}
        <motion.g
          animate={{ y: [0, -3, 0], x: [0, 8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <g transform="translate(272, 126)">
            <path d="M-16 0 L16 0 L11 7 L-11 7 Z" fill="#e11d48" />
            <path d="M0 0 L0 -22 L14 -4 Z" fill="#ffffff" />
            <path d="M-2 0 L-2 -15 L-11 -3 Z" fill="#fef3c7" />
          </g>
        </motion.g>
      </svg>
    );
  }

  if (variant === 1) {
    // Sunset Palace & Floating Lanterns
    return (
      <svg viewBox="0 0 420 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pc-city-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4c1d95" />
            <stop offset="50%" stopColor="#db2777" />
            <stop offset="100%" stopColor="#fdba74" />
          </linearGradient>
        </defs>
        <rect width="420" height="180" fill="url(#pc-city-sky)" />
        {/* Twinkling stars */}
        {[
          [42, 26],
          [112, 18],
          [208, 30],
          [356, 22],
          [390, 48],
        ].map(([x, y], i) => (
          <motion.circle
            key={i}
            cx={x}
            cy={y}
            r="2"
            fill="#fef08a"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2.2 + i * 0.4, repeat: Infinity }}
          />
        ))}
        {/* Setting Sun */}
        <g transform="translate(210, 108)">
          <motion.circle
            r="44"
            fill="#fef08a"
            opacity="0.22"
            animate={{ r: [42, 52, 42] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle r="28" fill="#fde68a" />
        </g>
        {/* Palace silhouette */}
        <path
          d="M0 180 L0 144 L48 144 L48 122 L64 106 L80 122 L80 144 L126 144 L126 112 Q165 82 204 112 L204 144 L232 144 L232 108 Q258 88 284 108 L284 144 L334 144 L334 116 L352 100 L370 116 L370 144 L420 144 L420 180 Z"
          fill="#3b0764"
          opacity="0.88"
        />
        {/* Lit palace arches */}
        {[148, 178, 248, 346].map((x, i) => (
          <rect key={i} x={x} y={136} width="10" height="16" rx="5" fill="#fbbf24" opacity="0.8" />
        ))}
        {/* Floating sky lanterns */}
        {[
          [94, 70, 0],
          [306, 62, 1.2],
          [260, 42, 2.1],
        ].map(([x, y, d], i) => (
          <motion.g
            key={i}
            animate={{ y: [0, -10, 0], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 4.5, delay: d, repeat: Infinity, ease: 'easeInOut' }}
          >
            <g transform={`translate(${x}, ${y})`}>
              <rect x="-5" y="-7" width="10" height="12" rx="3" fill="#fde68a" />
              <circle r="10" fill="#fb923c" opacity="0.22" />
            </g>
          </motion.g>
        ))}
      </svg>
    );
  }

  // Misty Mountain & Hot Air Balloon
  return (
    <svg viewBox="0 0 420 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pc-mtn-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#c7d2fe" />
        </linearGradient>
      </defs>
      <rect width="420" height="180" fill="url(#pc-mtn-sky)" />
      {/* Moon/sun */}
      <circle cx="96" cy="48" r="18" fill="#fef9c3" />
      {/* Hot air balloon */}
      <motion.g
        animate={{ y: [0, -9, 0], x: [0, 10, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="translate(310, 58)">
          <ellipse cx="0" cy="0" rx="14" ry="17" fill="#f43f5e" />
          <ellipse cx="0" cy="0" rx="7" ry="17" fill="#fbbf24" opacity="0.9" />
          <rect x="-4" y="21" width="8" height="6" rx="1" fill="#78350f" />
          <line x1="-5" y1="15" x2="-3" y2="21" stroke="#fef3c7" strokeWidth="1" />
          <line x1="5" y1="15" x2="3" y2="21" stroke="#fef3c7" strokeWidth="1" />
        </g>
      </motion.g>
      {/* Distant snow peaks */}
      <path d="M0 180 L76 86 L154 140 L236 62 L322 132 L380 88 L420 120 L420 180 Z" fill="#4338ca" />
      <path d="M236 62 L212 90 L226 86 L236 96 L248 84 L264 90 Z" fill="#eef2ff" />
      <path d="M76 86 L58 108 L72 104 L82 112 L94 106 Z" fill="#e0e7ff" />
      {/* Foreground ridge */}
      <path d="M0 180 Q110 128 220 154 T420 142 L420 180 Z" fill="#1e1b4b" />
      {/* Soaring birds */}
      <motion.g
        animate={{ x: [-12, 48] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      >
        <g transform="translate(148, 52)" stroke="#ffffff" strokeWidth="1.8" fill="none" strokeLinecap="round">
          <path d="M0 0 Q5 -6 10 0 Q15 -6 20 0" />
          <path d="M18 10 Q22 6 26 10 Q30 6 34 10" opacity="0.8" />
        </g>
      </motion.g>
    </svg>
  );
}

/* ── Spotlight Card (React Bits inspired cursor-tracking light sheen) ─────── */
function SpotlightCard({
  children,
  className = '',
  glowColor = 'rgba(124, 92, 255, 0.14)',
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/* ── 3D Flip Trip Postcard ────────────────────────────────────────────────── */
function TripFlipCard({
  trip,
  variant,
  packText,
  onPackTextChange,
  onTogglePacking,
  onAddPackingItem,
}: {
  trip: Trip;
  variant: 0 | 1 | 2;
  packText: string;
  onPackTextChange: (val: string) => void;
  onTogglePacking: (tripId: string, itemId: string) => void;
  onAddPackingItem: (tripId: string, label: string, category: PackingCategory) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const packedCount = trip.packing.filter((i) => i.packed).length;
  const pct = Math.round((packedCount / Math.max(1, trip.packing.length)) * 100);
  const daysLeft = daysUntilTrip(trip.startDate);
  const r = 17;
  const circ = 2 * Math.PI * r;
  const ringColor = variant === 0 ? '#0ea5e9' : variant === 1 ? '#e5486a' : '#7c5cff';

  return (
    <div
      data-no-tilt
      className="group h-[318px] cursor-pointer [perspective:1300px]"
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 185, damping: 22 }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* ── FRONT: Vivid Postcard ── */}
        <div
          className="absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border border-[var(--dl-line)] bg-[var(--dl-surface)] shadow-[0_18px_40px_-24px_rgba(14,21,48,0.45)] transition-shadow duration-300 group-hover:shadow-[0_26px_54px_-20px_rgba(52,81,232,0.38)] [backface-visibility:hidden]"
        >
          {/* Illustrated scene top */}
          <div className="relative h-[168px] shrink-0 overflow-hidden">
            <PostcardScene variant={variant} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

            {/* Postage stamp badge */}
            <div className="absolute top-3.5 right-3.5 flex flex-col items-center rounded-xl border-2 border-dashed border-white/80 bg-white/92 px-2.5 py-1.5 text-[#0e1530] shadow-md backdrop-blur-sm rotate-[3deg] transition-transform duration-300 group-hover:rotate-0 group-hover:scale-105">
              <span className="text-[9px] font-extrabold tracking-[0.14em] text-[#3451e8]">
                {monthStamp(trip.startDate)}
              </span>
              <span className="font-serif-display text-[20px] leading-none">
                {dayStamp(trip.startDate)}
              </span>
            </div>

            {/* Flip hint badge */}
            <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-sm">
              <RotateCw className="h-3 w-3 transition-transform duration-500 group-hover:rotate-180" />
              Tap to pack ({packedCount}/{trip.packing.length})
            </div>

            {/* Countdown pill */}
            <div className="absolute bottom-3 right-3.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0e1530] shadow-sm">
              {daysLeft === 0 ? 'Today!' : `${daysLeft}d away`}
            </div>
          </div>

          {/* Postcard details bottom */}
          <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-serif-display text-[26px] leading-tight text-[var(--dl-ink)]">
                  {trip.name}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium pk-text-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" style={{ color: ringColor }} />
                    {trip.destination}
                  </span>
                  {trip.budgetInr > 0 && (
                    <span className="rounded-full bg-[var(--dl-surface-2)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--dl-ink-2)] tabular-nums">
                      ₹{trip.budgetInr.toLocaleString('en-IN')}
                    </span>
                  )}
                </p>
              </div>

              {/* Circular packing readiness ring */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                <svg className="h-11 w-11 -rotate-90" viewBox="0 0 42 42">
                  <circle cx="21" cy="21" r={r} fill="none" stroke="var(--dl-line)" strokeWidth="4" />
                  <motion.circle
                    cx="21"
                    cy="21"
                    r={r}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="4"
                    strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={{ strokeDashoffset: circ * (1 - pct / 100) }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-[10px] font-extrabold tabular-nums">{pct}%</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="pk-text-muted">Packing progress</span>
                <span style={{ color: ringColor }}>
                  {pct === 100 ? 'Ready to fly!' : `${packedCount} of ${trip.packing.length} packed`}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-line)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full rounded-full"
                  style={{ background: ringColor }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── BACK: Interactive Packing Checklist ── */}
        <div
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--dl-line)] bg-gradient-to-br from-[var(--dl-surface)] via-[var(--dl-surface)] to-[#f0f7ff] p-4 sm:p-5 shadow-[0_22px_48px_-22px_rgba(14,21,48,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)] dark:to-[#13223a]"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--dl-line)]">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold tracking-[0.14em] uppercase" style={{ color: ringColor }}>
                Packing List · {packedCount}/{trip.packing.length}
              </p>
              <h3 className="truncate font-serif-display text-[22px] leading-tight">{trip.name}</h3>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFlipped(false);
              }}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[var(--dl-surface-2)] px-3 text-[11px] font-bold text-[var(--dl-ink-2)] transition hover:bg-[var(--dl-line)]"
            >
              <RotateCw className="h-3 w-3" />
              Front
            </button>
          </div>

          <div
            className="dl-scroll my-2 flex-1 space-y-1.5 overflow-y-auto pr-1"
            onClick={(e) => e.stopPropagation()}
          >
            {trip.packing.length === 0 ? (
              <p className="py-8 text-center text-xs pk-text-muted">No items yet — add your first essential below!</p>
            ) : (
              trip.packing.map((item) => (
                <motion.button
                  key={item.id}
                  layout
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onTogglePacking(trip.id, item.id)}
                  className="flex w-full min-w-0 items-center justify-between gap-2 rounded-xl bg-[var(--dl-surface-2)]/85 px-3 py-2 text-left text-xs transition-colors hover:bg-[#e3f1ff]/65 dark:hover:bg-[#1e3254]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                        item.packed
                          ? 'scale-105 border-[#0e9f6e] bg-[#0e9f6e] text-white'
                          : 'border-[#cfd5e6] bg-[var(--dl-surface)]'
                      }`}
                    >
                      {item.packed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span className={`truncate ${item.packed ? 'line-through opacity-50' : 'font-semibold'}`}>
                      {item.label}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-[var(--dl-surface)] px-2 py-0.5 text-[9.5px] font-bold uppercase pk-text-muted">
                    {item.category}
                  </span>
                </motion.button>
              ))
            )}
          </div>

          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const val = packText.trim();
              if (!val) return;
              onAddPackingItem(trip.id, val, 'essentials');
              onPackTextChange('');
            }}
            className="flex gap-2 pt-2 border-t border-[var(--dl-line)]"
          >
            <input
              type="text"
              placeholder="Add packing item..."
              value={packText}
              onChange={(e) => onPackTextChange(e.target.value)}
              className="h-9 min-w-0 flex-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 text-xs outline-none focus:border-[#1d8fe1]"
            />
            <button
              type="submit"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition hover:scale-105 active:scale-95"
              style={{ background: ringColor }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Sparkle Celebration Burst ───────────────────────────────────────────── */
function SparkleBurst({ triggerKey }: { triggerKey: number }) {
  if (!triggerKey) return null;
  const dots = ['#3451e8', '#0e9f6e', '#e5486a', '#f59e0b', '#7c5cff', '#0ea5e9', '#ec4899', '#22c55e'];
  return (
    <div key={triggerKey} className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center">
      <div className="relative">
        {dots.map((color, i) => {
          const angle = (i / dots.length) * Math.PI * 2;
          const dist = 54 + (i % 2) * 26;
          return (
            <motion.span
              key={i}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{
                x: Math.cos(angle) * dist,
                y: Math.sin(angle) * dist - 14,
                scale: 0,
                opacity: 0,
                rotate: 180,
              }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-2.5 w-2.5 rounded-full"
              style={{ background: color }}
            />
          );
        })}
      </div>
    </div>
  );
}

interface TripsPageProps {
  trips: Trip[];
  purchases: PurchaseItem[];
  onAddTrip: (trip: Omit<Trip, 'id' | 'packing'>) => void;
  onTogglePacking: (tripId: string, itemId: string) => void;
  onAddPackingItem: (tripId: string, label: string, category: PackingCategory) => void;
  onAddPurchase: (item: Omit<PurchaseItem, 'id' | 'bought'>) => void;
  onTogglePurchaseBought: (
    id: string,
    logAsSpend: boolean,
    actualPriceInr?: number,
    accountId?: string,
  ) => void;
  onDeletePurchase: (id: string) => void;
  onNavigate?: (tab: TabKey) => void;
}

export function TripsPage({
  trips,
  purchases,
  onAddTrip,
  onTogglePacking,
  onAddPackingItem,
  onAddPurchase,
  onTogglePurchaseBought,
  onDeletePurchase,
  onNavigate,
}: TripsPageProps) {
  const [tripName, setTripName] = useState('');
  const [dest, setDest] = useState('');
  const [startDate, setStartDate] = useState('');
  const [budget, setBudget] = useState('5000');
  const [packText, setPackText] = useState<Record<string, string>>({});

  const [buyTitle, setBuyTitle] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [buyPriority, setBuyPriority] = useState<'need' | 'want'>('need');
  const [filter, setFilter] = useState<PurchaseFilter>('all');

  // Inline "Which account paid?" confirmation state when clicking Bought
  const [buyingItemId, setBuyingItemId] = useState<string | null>(null);
  const [actualPrice, setActualPrice] = useState('');
  const [accounts, setAccounts] = useState<AccountOption[]>(loadSavedAccounts);
  const [chosenAccId, setChosenAccId] = useState<string>(() => loadSavedAccounts()[0]?.id ?? 'acc-1');
  const [statusToast, setStatusToast] = useState<string>('');
  const [burstKey, setBurstKey] = useState(0);

  const handleOpenBuyPicker = (item: PurchaseItem) => {
    const fresh = loadSavedAccounts();
    setAccounts(fresh);
    setChosenAccId(fresh[0]?.id ?? 'acc-1');
    setActualPrice(String(item.estimatedPriceInr || ''));
    setBuyingItemId(buyingItemId === item.id ? null : item.id);
  };

  const handleConfirmBuy = (item: PurchaseItem, logAsSpend: boolean) => {
    const parsedAmt = Number.parseInt(actualPrice, 10);
    const finalAmt = Number.isFinite(parsedAmt) && parsedAmt >= 0 ? parsedAmt : item.estimatedPriceInr;
    onTogglePurchaseBought(item.id, logAsSpend, finalAmt, logAsSpend ? chosenAccId : undefined);
    setBurstKey((k) => k + 1);
    if (logAsSpend && finalAmt > 0) {
      const accName = accounts.find((a) => a.id === chosenAccId)?.name ?? 'Account';
      setStatusToast(`Logged ₹${finalAmt.toLocaleString('en-IN')} from ${accName} into Money!`);
    } else {
      setStatusToast(`Marked "${item.title}" as bought!`);
    }
    window.setTimeout(() => setStatusToast(''), 4000);
    setBuyingItemId(null);
  };

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripName.trim() || !dest.trim()) return;
    const start = startDate || new Date().toISOString().slice(0, 10);
    onAddTrip({
      name: tripName.trim(),
      destination: dest.trim(),
      startDate: start,
      endDate: start,
      budgetInr: Number.parseInt(budget, 10) || 0,
    });
    setTripName('');
    setDest('');
    setStartDate('');
  };

  const handleCreatePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyTitle.trim()) return;
    onAddPurchase({
      title: buyTitle.trim(),
      category: 'General',
      estimatedPriceInr: Number.parseInt(buyPrice, 10) || 0,
      priority: buyPriority,
    });
    setBuyTitle('');
    setBuyPrice('');
  };

  const pendingBuyTotal = purchases
    .filter((p) => !p.bought)
    .reduce((sum, p) => sum + p.estimatedPriceInr, 0);
  const boughtCount = purchases.filter((p) => p.bought).length;
  const totalPackItems = trips.reduce((s, t) => s + t.packing.length, 0);
  const totalPacked = trips.reduce((s, t) => s + t.packing.filter((p) => p.packed).length, 0);
  const packPct = totalPackItems ? Math.round((totalPacked / totalPackItems) * 100) : 0;

  const filteredPurchases = useMemo(() => {
    return purchases.filter((p) => {
      if (filter === 'pending') return !p.bought;
      if (filter === 'bought') return p.bought;
      if (filter === 'need') return p.priority === 'need';
      if (filter === 'want') return p.priority === 'want';
      return true;
    });
  }, [purchases, filter]);

  const filterOptions: { id: PurchaseFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: purchases.length },
    { id: 'pending', label: 'To buy', count: purchases.length - boughtCount },
    { id: 'bought', label: 'Bought', count: boughtCount },
    { id: 'need', label: 'Needs', count: purchases.filter((p) => p.priority === 'need').length },
    { id: 'want', label: 'Wants', count: purchases.filter((p) => p.priority === 'want').length },
  ];

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <SparkleBurst triggerKey={burstKey} />

      <PageHeroBanner
        theme="trips"
        tall
        eyebrow="Travel & Shopping"
        title="Trips, Packing & Purchases"
        subtitle="Flip any destination postcard to pack, and tap Bought to pay right from your savings account."
        milestones={[
          { label: 'Trips', value: `${trips.length}`, pct: Math.min(100, trips.length * 50) },
          {
            label: 'Packing done',
            value: `${totalPacked}/${totalPackItems}`,
            pct: packPct,
          },
          {
            label: 'To buy',
            value: `₹${pendingBuyTotal.toLocaleString('en-IN')}`,
            pct: pendingBuyTotal > 0 ? 45 : 100,
          },
        ]}
      />

      <AnimatePresence>
        {statusToast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="flex items-center gap-2 rounded-2xl border border-[#a7f3d0] bg-gradient-to-r from-[#ecfdf5] to-[#e0f6ec] px-4 py-3 text-xs font-bold text-[#0e9f6e] shadow-md"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            {statusToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vibrant Alive Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Trips planned',
            value: `${trips.length}`,
            sub: trips[0] ? `Next: ${trips[0].name}` : 'Plan your first!',
            bg: 'from-[#e0f2fe] to-[#bae6fd]/60 dark:from-[#122a44] dark:to-[#102136]',
            accent: '#0284c7',
            icon: Plane,
          },
          {
            label: 'Packing ready',
            value: `${packPct}%`,
            sub: `${totalPacked} of ${totalPackItems} items`,
            bg: 'from-[#dcfce7] to-[#bbf7d0]/60 dark:from-[#113028] dark:to-[#102620]',
            accent: '#0e9f6e',
            icon: Luggage,
          },
          {
            label: 'Left to buy',
            value: `₹${pendingBuyTotal.toLocaleString('en-IN')}`,
            sub: `${purchases.length - boughtCount} items waiting`,
            bg: 'from-[#ffe4e6] to-[#fecdd3]/60 dark:from-[#361c2a] dark:to-[#2a1722]',
            accent: '#e5486a',
            icon: Tag,
          },
          {
            label: 'Bought & logged',
            value: `${boughtCount}`,
            sub: 'Synced to Money',
            bg: 'from-[#ede9fe] to-[#ddd6fe]/60 dark:from-[#261f4a] dark:to-[#1d1839]',
            accent: '#7c5cff',
            icon: ShoppingBag,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              whileHover={{ y: -3, scale: 1.015 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className={`group min-w-0 rounded-[22px] border border-[var(--dl-line)] bg-gradient-to-br ${card.bg} p-3.5 shadow-sm sm:p-4`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[10.5px] font-bold tracking-wide uppercase pk-text-muted sm:text-[11px]">
                  {card.label}
                </span>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 dark:bg-white/10"
                  style={{ color: card.accent }}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 truncate font-serif-display text-[24px] leading-none tabular-nums sm:text-[30px]" style={{ color: card.accent }}>
                {card.value}
              </p>
              <p className="mt-1 truncate text-[11px] font-medium pk-text-muted">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Add Trip — Playful animated creator bar */}
      <SpotlightCard
        glowColor="rgba(14, 165, 233, 0.16)"
        className="dl-card rounded-[24px] bg-gradient-to-br from-[#e0f2fe]/80 via-[var(--dl-surface)] to-[#e8ecff]/70 p-5 dark:from-[#12263d] dark:via-[#141a2e] dark:to-[#1a2244]"
      >
        <form onSubmit={handleCreateTrip} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <motion.span
                animate={{ rotate: [0, -8, 6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0ea5e9] to-[#3451e8] text-white shadow-md"
              >
                <Plane className="h-4 w-4" />
              </motion.span>
              <div>
                <h2 className="font-serif-display text-[23px] leading-none">Plan a new trip</h2>
                <p className="mt-0.5 text-[11.5px] pk-text-muted">Synced live with Plans &amp; Goals — creates a 3D flip postcard on both pages.</p>
              </div>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Trip name (e.g. Goa Trip)"
              value={tripName}
              onChange={(e) => setTripName(e.target.value)}
              className="h-10 min-w-0 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-medium outline-none focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20"
            />
            <input
              type="text"
              required
              placeholder="Destination"
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              className="h-10 min-w-0 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-medium outline-none focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20"
            />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 min-w-0 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-medium outline-none focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20"
            />
            <div className="flex min-w-0 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Budget ₹"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="h-10 min-w-0 flex-1 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#0ea5e9] focus:ring-2 focus:ring-[#0ea5e9]/20"
              />
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="submit"
                className="h-10 shrink-0 rounded-full bg-gradient-to-r from-[#0ea5e9] to-[#3451e8] px-5 text-xs font-bold text-white shadow-md hover:opacity-95"
              >
                Add
              </motion.button>
            </div>
          </div>
        </form>
      </SpotlightCard>

      {/* 3D Flip Trip Postcards */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-serif-display text-[25px] leading-none">Your destination postcards</h2>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f1ff] px-2.5 py-1 text-[10.5px] font-bold text-[#0284c7]">
              <RotateCw className="h-3 w-3" />
              Click any card to flip
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className="inline-flex items-center gap-1 rounded-full bg-[#efeaff] px-3 py-1 text-[10.5px] font-bold text-[#7c5cff] transition hover:bg-[#e1d7ff]"
              >
                Synced with Plans &amp; Goals
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {trips.map((trip, i) => (
            <TripFlipCard
              key={trip.id}
              trip={trip}
              variant={(i % 3) as 0 | 1 | 2}
              packText={packText[trip.id] ?? ''}
              onPackTextChange={(val) => setPackText((p) => ({ ...p, [trip.id]: val }))}
              onTogglePacking={onTogglePacking}
              onAddPackingItem={onAddPackingItem}
            />
          ))}
        </div>
      </div>

      {/* Purchases & Shopping List — Spotlight + RubberSegment + Mini Bank Cards */}
      <SpotlightCard
        glowColor="rgba(124, 92, 255, 0.14)"
        className="dl-card rounded-[26px] bg-gradient-to-br from-[#fff1f6] via-[var(--dl-surface)] to-[#f3efff] p-5 sm:p-6 dark:from-[#2b1628] dark:via-[#141a2e] dark:to-[#1e1a3a]"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.span
                whileHover={{ rotate: -10, scale: 1.08 }}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#7c5cff] text-white shadow-md"
              >
                <ShoppingBag className="h-5 w-5" />
              </motion.span>
              <div>
                <h2 className="font-serif-display text-[25px] leading-none">
                  Purchases &amp; Shopping List
                </h2>
                <p className="mt-1 text-xs pk-text-muted">
                  Tap <strong>Bought</strong> to pick a bank account card &amp; add it to this month&apos;s spending.
                </p>
              </div>
            </div>

            {/* RubberSegment-style spring filter tabs */}
            <div className="no-scrollbar flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/90 p-1">
              {filterOptions.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`relative rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                      active ? 'text-white' : 'text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="tripsPurchaseFilter"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#7c5cff] to-[#3451e8] shadow-sm"
                      />
                    )}
                    <span className="relative z-10 tabular-nums">
                      {opt.label} · {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleCreatePurchase} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Add item to buy (e.g. Running shoes)..."
              value={buyTitle}
              onChange={(e) => setBuyTitle(e.target.value)}
              className="h-10 min-w-0 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 text-xs font-medium outline-none focus:border-[#7c5cff] focus:ring-2 focus:ring-[#7c5cff]/20 sm:col-span-2"
            />
            <input
              type="number"
              min="0"
              placeholder="Est. price ₹"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              className="h-10 min-w-0 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-bold tabular-nums outline-none focus:border-[#7c5cff] focus:ring-2 focus:ring-[#7c5cff]/20"
            />
            <div className="flex min-w-0 gap-2">
              <select
                value={buyPriority}
                onChange={(e) => setBuyPriority(e.target.value as 'need' | 'want')}
                className="h-10 w-24 shrink-0 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-bold outline-none"
              >
                <option value="need">Need</option>
                <option value="want">Want</option>
              </select>
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="submit"
                className="h-10 min-w-[84px] flex-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#7c5cff] to-[#ec4899] px-4 text-xs font-bold text-white shadow-md hover:opacity-95"
              >
                + Add
              </motion.button>
            </div>
          </form>

          <div className="grid gap-3.5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredPurchases.map((item) => {
                const isPicking = buyingItemId === item.id;
                const emoji = pickPurchaseEmoji(item.title, item.priority);
                const isNeed = item.priority === 'need';
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    whileHover={{ y: -2 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className={`group flex flex-col gap-3 rounded-[22px] border p-4 shadow-sm transition-shadow hover:shadow-md ${
                      item.bought
                        ? 'border-[#bbf7d0] bg-[#f0fdf4]/70 dark:border-[#14532d] dark:bg-[#112921]/70'
                        : 'border-[var(--dl-line)] bg-[var(--dl-surface)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                      {/* Animated Emoji Badge */}
                      <motion.div
                        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.12 }}
                        transition={{ duration: 0.45 }}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[20px] shadow-inner sm:h-12 sm:w-12 sm:text-[22px] ${
                          item.bought
                            ? 'bg-[#dcfce7] dark:bg-[#143d2d]'
                            : isNeed
                              ? 'bg-gradient-to-br from-[#ffe4e6] to-[#fecdd3] dark:from-[#3d1c2b] dark:to-[#2e1621]'
                              : 'bg-gradient-to-br from-[#fef3c7] to-[#fde68a] dark:from-[#3b2f16] dark:to-[#2e2412]'
                        }`}
                      >
                        {item.bought ? '✅' : emoji}
                      </motion.div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                              item.bought
                                ? 'bg-[#dcfce7] text-[#0e9f6e]'
                                : isNeed
                                  ? 'bg-[#ffe8ee] text-[#e5486a]'
                                  : 'bg-[#fff3d1] text-[#b87600]'
                            }`}
                          >
                            {item.bought ? 'Bought' : item.priority}
                          </span>
                          <span className="rounded-full bg-[var(--dl-surface-2)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--dl-ink)] tabular-nums">
                            ₹{item.estimatedPriceInr.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p
                          className={`mt-1 truncate text-[14px] font-bold sm:text-[14.5px] ${
                            item.bought ? 'line-through opacity-55' : ''
                          }`}
                        >
                          {item.title}
                        </p>
                      </div>

                      <div className="ml-auto flex w-full shrink-0 items-center justify-end gap-1.5 sm:ml-0 sm:w-auto">
                        {!item.bought ? (
                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            type="button"
                            onClick={() => handleOpenBuyPicker(item)}
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#3451e8] to-[#7c5cff] px-3.5 text-[11px] font-bold text-white shadow-sm hover:opacity-95"
                          >
                            <Wallet className="h-3.5 w-3.5" />
                            Bought
                          </motion.button>
                        ) : (
                          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#e0f6ec] px-2.5 py-1 text-[11px] font-extrabold text-[#0e9f6e]">
                            Done
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeletePurchase(item.id)}
                          aria-label="Delete purchase"
                          className="rounded-lg p-2 text-[var(--dl-ink-3)] transition hover:bg-[#ffe8ee] hover:text-[#e5486a]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Visual 3-Account Bank Card Picker */}
                    <AnimatePresence>
                      {isPicking && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-3 overflow-hidden rounded-2xl border border-[#c7d2fe] bg-gradient-to-br from-[#eef2ff] to-[#f5f3ff] p-3.5 dark:border-[#3451e8]/45 dark:from-[#172145] dark:to-[#1d1940]"
                        >
                          <div className="flex items-center justify-between text-[11.5px]">
                            <span className="font-extrabold text-[#3451e8]">
                              Which account paid?
                            </span>
                            <button
                              type="button"
                              onClick={() => setBuyingItemId(null)}
                              className="rounded-full p-1 text-[var(--dl-ink-3)] hover:bg-white/60 hover:text-[var(--dl-ink)]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Miniature colorful bank cards */}
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {accounts.map((acc) => {
                              const selected = chosenAccId === acc.id;
                              return (
                                <motion.button
                                  key={acc.id}
                                  whileTap={{ scale: 0.96 }}
                                  type="button"
                                  onClick={() => setChosenAccId(acc.id)}
                                  className={`relative flex flex-col justify-between overflow-hidden rounded-xl p-2.5 text-left text-white shadow-sm transition-all ${
                                    selected ? 'ring-2 ring-offset-2 ring-[#3451e8] scale-[1.02]' : 'opacity-80 hover:opacity-100'
                                  }`}
                                  style={{
                                    background: `linear-gradient(135deg, ${acc.color} 0%, ${acc.color}cc 100%)`,
                                  }}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="h-3 w-4 rounded-[3px] bg-white/40" />
                                    {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                                  </div>
                                  <div className="mt-2">
                                    <p className="truncate text-[10px] font-semibold text-white/85">
                                      {acc.name}
                                    </p>
                                    <p className="text-xs font-extrabold tabular-nums">
                                      ₹{acc.balance.toLocaleString('en-IN')}
                                    </p>
                                  </div>
                                </motion.button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={actualPrice}
                              onChange={(e) => setActualPrice(e.target.value)}
                              placeholder="Actual ₹ paid"
                              className="h-9 w-full min-w-0 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-bold tabular-nums outline-none focus:border-[#3451e8] sm:w-32"
                            />
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              type="button"
                              onClick={() => handleConfirmBuy(item, true)}
                              className="h-9 min-w-[130px] flex-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#0e9f6e] to-[#059669] px-3 text-[11px] font-extrabold text-white shadow-sm hover:opacity-95"
                            >
                              Pay &amp; add to Money
                            </motion.button>
                            <button
                              type="button"
                              onClick={() => handleConfirmBuy(item, false)}
                              className="h-9 shrink-0 whitespace-nowrap rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-[11px] font-bold text-[var(--dl-ink-2)] hover:bg-[var(--dl-surface-2)]"
                            >
                              Skip Money
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {filteredPurchases.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-[var(--dl-line)] py-8 text-center text-xs pk-text-muted">
                Nothing in this filter yet. Add an item above or switch tabs!
              </div>
            )}
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
