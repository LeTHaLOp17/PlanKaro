import { motion } from 'framer-motion';
import { Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { useSharedDayPhase } from '../lib/dayPhase';

export type HeroTheme =
  | 'calendar'
  | 'events'
  | 'fitness'
  | 'money'
  | 'trips'
  | 'milestones'
  | 'streaks'
  | 'journal'
  | 'inbox'
  | 'reminders'
  | 'settings';

export interface HeroMilestoneChip {
  label: string;
  value: string;
  pct: number; // 0..100
}

const THEMES: Record<
  HeroTheme,
  { sky: [string, string]; h1: string; h2: string; h3: string; orb: string }
> = {
  calendar: {
    sky: ['#2563eb', '#93c5fd'],
    h1: '#60a5fa',
    h2: '#3b82f6',
    h3: '#1e3a8a',
    orb: '#fef08a',
  },
  events: {
    sky: ['#7c2d12', '#fb923c'],
    h1: '#fdba74',
    h2: '#f97316',
    h3: '#9a3412',
    orb: '#fef3c7',
  },
  fitness: {
    sky: ['#065f46', '#6ee7b7'],
    h1: '#34d399',
    h2: '#10b981',
    h3: '#064e3b',
    orb: '#fef9c3',
  },
  money: {
    sky: ['#92400e', '#fcd34d'],
    h1: '#fbbf24',
    h2: '#d97706',
    h3: '#78350f',
    orb: '#fffbeb',
  },
  trips: {
    sky: ['#0284c7', '#7dd3fc'],
    h1: '#38bdf8',
    h2: '#0ea5e9',
    h3: '#0c4a6e',
    orb: '#fde68a',
  },
  milestones: {
    sky: ['#3730a3', '#a78bfa'],
    h1: '#818cf8',
    h2: '#4f46e5',
    h3: '#1e1b4b',
    orb: '#fef08a',
  },
  streaks: {
    sky: ['#9a3412', '#fb923c'],
    h1: '#f97316',
    h2: '#ea580c',
    h3: '#7c2d12',
    orb: '#fef08a',
  },
  journal: {
    sky: ['#4c1d95', '#f472b6'],
    h1: '#c084fc',
    h2: '#9333ea',
    h3: '#3b0764',
    orb: '#fde68a',
  },
  inbox: {
    sky: ['#334155', '#94a3b8'],
    h1: '#64748b',
    h2: '#475569',
    h3: '#1e293b',
    orb: '#e0e7ff',
  },
  reminders: {
    sky: ['#0f766e', '#22d3ee'],
    h1: '#14b8a6',
    h2: '#0d9488',
    h3: '#115e59',
    orb: '#fef08a',
  },
  settings: {
    sky: ['#1e293b', '#475569'],
    h1: '#334155',
    h2: '#1e293b',
    h3: '#0f172a',
    orb: '#bfdbfe',
  },
};

/**
 * Animated paper-cut hero banner powered by framer-motion.
 * Gives every page a living top card just like the Today DayScene.
 */
export function PageHeroBanner({
  theme,
  eyebrow,
  title,
  subtitle,
  milestones = [],
  action,
  tall = false,
}: {
  theme: HeroTheme;
  eyebrow: string;
  title: string;
  subtitle: string;
  milestones?: HeroMilestoneChip[];
  action?: React.ReactNode;
  tall?: boolean;
}) {
  const t = THEMES[theme];
  const gradId = `pkHero-${theme}`;
  const phase = useSharedDayPhase();
  const isNight = phase === 'night';
  const isDusk = phase === 'dusk';
  const isDawn = phase === 'dawn';

  const orbY = isDawn ? 112 : isDusk ? 124 : isNight ? 66 : 70;
  const orbColor = isNight ? '#f8fafc' : isDusk ? '#ff9e74' : isDawn ? '#ffd59a' : t.orb;
  const skyOverlay = isNight
    ? 'linear-gradient(180deg, rgba(10,14,38,0.72) 0%, rgba(28,32,78,0.52) 100%)'
    : isDusk
      ? 'linear-gradient(180deg, rgba(120,42,102,0.34) 0%, rgba(255,122,72,0.34) 100%)'
      : isDawn
        ? 'linear-gradient(180deg, rgba(255,159,194,0.30) 0%, rgba(255,220,170,0.22) 100%)'
        : 'none';
  const PhaseIcon = isNight ? Moon : isDusk ? Sunset : isDawn ? Sunrise : Sun;
  const phaseLabel = isNight ? 'Night' : isDusk ? 'Dusk' : isDawn ? 'Dawn' : 'Day';
  const moonCutId = `pkHeroMoonCut-${theme}`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[22px] sm:rounded-[26px] shadow-[0_20px_44px_-22px_rgba(14,21,48,0.45)] transition-shadow duration-300 hover:shadow-[0_26px_52px_-20px_rgba(52,81,232,0.42)] ${
        tall ? 'min-h-[250px] sm:min-h-[330px]' : 'min-h-[210px] sm:min-h-[285px]'
      }`}
    >
      <svg
        viewBox="0 0 1000 260"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.sky[0]} />
            <stop offset="100%" stopColor={t.sky[1]} />
          </linearGradient>
        </defs>
        <rect width="1000" height="260" fill={`url(#${gradId})`} />

        {/* Live Day/Night phase atmospheric overlay synced from Home Day Dial */}
        {skyOverlay !== 'none' && (
          <foreignObject x="0" y="0" width="1000" height="260">
            <div style={{ width: '100%', height: '100%', background: skyOverlay, transition: 'background 0.6s ease' }} />
          </foreignObject>
        )}

        {/* Twinkling stars (bright & plentiful at night/dusk!) */}
        {[
          [120, 32],
          [240, 56],
          [290, 24],
          [420, 48],
          [520, 36],
          [635, 22],
          [710, 26],
          [785, 42],
          [920, 38],
        ].map(([cx, cy], i) => (
          <motion.circle
            key={cx}
            cx={cx}
            cy={cy}
            r={isNight ? (i % 2 === 0 ? 2.4 : 1.6) : i % 2 === 0 ? 1.8 : 1.3}
            fill="#ffffff"
            animate={{
              opacity: isNight
                ? [0.45, 1, 0.45]
                : isDusk
                  ? [0.22, 0.68, 0.22]
                  : [0.1, 0.45, 0.1],
            }}
            transition={{ duration: 2.6 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Pulsing glowing Sun / Crescent Moon synced to Home Day Dial */}
        <motion.circle
          cx="840"
          cy={orbY}
          fill={orbColor}
          animate={{ r: [74, 88, 74], opacity: [isNight ? 0.08 : 0.12, isNight ? 0.18 : 0.24, isNight ? 0.08 : 0.12] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="840"
          cy={orbY}
          fill={orbColor}
          animate={{ r: [50, 62, 50], opacity: [isNight ? 0.16 : 0.22, isNight ? 0.28 : 0.34, isNight ? 0.16 : 0.22] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        {isNight ? (
          <g>
            <defs>
              <mask id={moonCutId}>
                <rect x="790" y="16" width="100" height="100" fill="#ffffff" />
                <circle cx="852" cy={orbY - 7} r="20" fill="#000000" />
              </mask>
            </defs>
            <motion.circle
              cx="840"
              cy={orbY}
              r="24"
              fill={orbColor}
              mask={`url(#${moonCutId})`}
              animate={{ opacity: [0.92, 1, 0.92] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </g>
        ) : (
          <motion.circle
            cx="840"
            cy={orbY}
            r="24"
            fill={orbColor}
            animate={{ opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        {/* Gliding birds */}
        <motion.g
          stroke="#ffffff"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          opacity="0.55"
          animate={{ x: [-120, 1080] }}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
        >
          <path d="M18 96 Q24 90 30 96 Q36 90 42 96" />
          <path d="M48 106 Q53 101 58 106 Q63 101 68 106" />
        </motion.g>

        {/* Drifting cloud 1 */}
        <motion.g
          fill="#ffffff"
          opacity="0.22"
          animate={{ x: [-40, 120, -40] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="180" cy="54" rx="44" ry="16" />
          <ellipse cx="212" cy="48" rx="28" ry="16" />
          <ellipse cx="152" cy="58" rx="24" ry="12" />
        </motion.g>

        {/* Drifting cloud 2 */}
        <motion.g
          fill="#ffffff"
          opacity="0.18"
          animate={{ x: [30, -90, 30] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="640" cy="46" rx="36" ry="13" />
          <ellipse cx="668" cy="42" rx="22" ry="13" />
        </motion.g>

        {/* Page-unique animated paper-cut silhouette art */}
        {theme === 'milestones' ? (
          <>
            <path d="M0,260 L200,120 L380,220 L590,85 L810,210 L1000,130 L1000,260 Z" fill={t.h1} />
            <path d="M0,260 L260,165 L490,235 L720,125 L1000,200 L1000,260 Z" fill={t.h2} />
            {/* Anchored waving peak flag */}
            <g transform="translate(588, 85)">
              <line x1="0" y1="0" x2="0" y2="-35" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              <motion.path
                d="M0,-35 L34,-25 L0,-15 Z"
                fill="#facc15"
                animate={{ scaleX: [1, 0.85, 1] }}
                transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
              />
            </g>
            <path d="M0,235 Q300,205 600,230 T1000,215 L1000,260 L0,260 Z" fill={t.h3} />
          </>
        ) : theme === 'trips' ? (
          <>
            <motion.path
              d="M0,175 Q260,145 520,180 T1000,160 L1000,260 L0,260 Z"
              fill={t.h1}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M0,210 Q320,185 620,215 T1000,198 L1000,260 L0,260 Z"
              fill={t.h2}
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <path d="M0,238 Q300,222 650,240 T1000,230 L1000,260 L0,260 Z" fill={t.h3} />
            {/* Floating hot-air balloon */}
            <motion.g
              animate={{ y: [0, -10, 0], x: [0, 14, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            >
              <circle cx="710" cy="64" r="14" fill="#fb7185" />
              <line x1="705" y1="77" x2="707" y2="85" stroke="#fff" strokeWidth="1.5" opacity="0.8" />
              <line x1="715" y1="77" x2="713" y2="85" stroke="#fff" strokeWidth="1.5" opacity="0.8" />
              <rect x="706" y="85" width="8" height="6" rx="1.5" fill="#fde68a" />
            </motion.g>
          </>
        ) : theme === 'money' ? (
          <>
            <motion.path
              d="M0,175 Q260,126 520,168 T1000,140 L1000,260 L0,260 Z"
              fill={t.h1}
              opacity="0.88"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <path d="M0,206 Q320,166 640,208 T1000,185 L1000,260 L0,260 Z" fill={t.h2} opacity="0.94" />
            {/* Floating golden coins across the golden sky */}
            {[
              { x: 180, y: 128, r: 10, d: 3.4 },
              { x: 460, y: 96, r: 12, d: 4.1 },
              { x: 640, y: 138, r: 9, d: 3.8 },
              { x: 750, y: 112, r: 11, d: 4.5 },
            ].map((coin, i) => (
              <motion.g
                key={coin.x}
                transform={`translate(${coin.x}, ${coin.y})`}
                animate={{ y: [0, -14, 0] }}
                transition={{ duration: coin.d, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
              >
                <circle r={coin.r} fill="#fde047" stroke="#b45309" strokeWidth="1.6" />
                <text
                  y={coin.r * 0.36}
                  textAnchor="middle"
                  fontSize={coin.r * 1.1}
                  fontWeight="800"
                  fill="#92400e"
                >
                  ₹
                </text>
              </motion.g>
            ))}
            <path d="M0,234 Q360,210 700,238 T1000,222 L1000,260 L0,260 Z" fill={t.h3} />
          </>
        ) : theme === 'fitness' ? (
          <>
            <motion.path
              d="M0,170 Q220,120 480,162 T1000,136 L1000,260 L0,260 Z"
              fill={t.h1}
              opacity="0.88"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <path d="M0,204 Q300,162 620,206 T1000,182 L1000,260 L0,260 Z" fill={t.h2} opacity="0.94" />
            {/* Animated ECG heartbeat pulse line across the ridge */}
            <motion.path
              d="M0,202 L340,202 L362,188 L378,220 L398,162 L416,216 L432,194 L448,202 L1000,202"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: [0, 1, 1], opacity: [0.15, 0.72, 0.15] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Floating vitality sparkles */}
            {[[190, 152], [580, 128], [760, 146]].map(([cx, cy], i) => (
              <motion.circle
                key={cx}
                cx={cx}
                cy={cy}
                r="3.2"
                fill="#fef9c3"
                animate={{ y: [0, -14, 0], opacity: [0.25, 0.85, 0.25] }}
                transition={{ duration: 3.4 + i * 0.7, repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
            <path d="M0,234 Q360,208 700,236 T1000,220 L1000,260 L0,260 Z" fill={t.h3} />
          </>
        ) : (
          <>
            <motion.path
              d="M0,165 Q240,115 510,160 T1000,135 L1000,260 L0,260 Z"
              fill={t.h1}
              opacity="0.85"
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <path d="M0,200 Q300,158 610,202 T1000,180 L1000,260 L0,260 Z" fill={t.h2} opacity="0.92" />
            <path d="M0,232 Q360,205 700,232 T1000,218 L1000,260 L0,260 Z" fill={t.h3} />
          </>
        )}
      </svg>

      {/* Small live Day/Night sync badge in top-right */}
      <span
        className="pointer-events-none absolute top-4 right-5 z-20 hidden items-center gap-1 rounded-full bg-white/18 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur-md sm:inline-flex"
        title="Synced with your Home Day Dial"
      >
        <PhaseIcon className="h-3 w-3" />
        {phaseLabel}
      </span>

      <div className="relative z-10 flex flex-col gap-3 p-4 text-white sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:p-7">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 sm:text-[10.5px]">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-serif-display text-[30px] leading-[1.04] text-white sm:text-[46px]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-xl text-xs text-white/85 sm:text-[13.5px]">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {milestones.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-2 px-4 pb-4 sm:flex sm:flex-wrap sm:gap-2.5 sm:px-7 sm:pb-6">
          {milestones.map((m, idx) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.06, duration: 0.3 }}
              whileHover={{ y: -2, backgroundColor: 'rgba(255,255,255,0.22)' }}
              className="min-w-0 flex-1 rounded-2xl border border-white/25 bg-white/15 px-2.5 py-2 text-white backdrop-blur-md transition-colors sm:min-w-[130px] sm:px-3"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                <span className="truncate">{m.label}</span>
                <span className="tabular-nums text-white">{m.value}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(0, Math.min(100, m.pct))}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24, delay: 0.15 + idx * 0.06 }}
                  className="h-full rounded-full bg-white"
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.section>
  );
}
