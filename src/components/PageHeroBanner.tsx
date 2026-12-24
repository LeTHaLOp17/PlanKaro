export type HeroTheme =
  | 'calendar'
  | 'events'
  | 'fitness'
  | 'money'
  | 'trips'
  | 'milestones'
  | 'journal'
  | 'inbox'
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
  settings: {
    sky: ['#1e293b', '#475569'],
    h1: '#334155',
    h2: '#1e293b',
    h3: '#0f172a',
    orb: '#bfdbfe',
  },
};

/**
 * Reusable interactive paper-cut hero banner with unique per-page artwork
 * and embedded milestone progress chips (matches Today's DayScene craft).
 */
export function PageHeroBanner({
  theme,
  eyebrow,
  title,
  subtitle,
  milestones = [],
  action,
}: {
  theme: HeroTheme;
  eyebrow: string;
  title: string;
  subtitle: string;
  milestones?: HeroMilestoneChip[];
  action?: React.ReactNode;
}) {
  const t = THEMES[theme];
  const gradId = `pkHero-${theme}`;

  return (
    <section className="relative overflow-hidden rounded-[26px] shadow-[0_18px_40px_-22px_rgba(14,21,48,0.42)]">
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
        {/* Soft glowing sun/moon */}
        <circle cx="840" cy="72" r="54" fill={t.orb} opacity="0.22" />
        <circle cx="840" cy="72" r="24" fill={t.orb} opacity="0.95" />

        {/* Page-unique paper-cut silhouette art */}
        {theme === 'milestones' ? (
          <>
            <path d="M0,260 L200,120 L380,220 L590,85 L810,210 L1000,130 L1000,260 Z" fill={t.h1} />
            <path d="M0,260 L260,165 L490,235 L720,125 L1000,200 L1000,260 Z" fill={t.h2} />
            <path d="M588,85 L588,52 L620,62 L588,72" fill="#facc15" />
            <path d="M0,235 Q300,205 600,230 T1000,215 L1000,260 L0,260 Z" fill={t.h3} />
          </>
        ) : theme === 'trips' ? (
          <>
            <path d="M0,175 Q260,145 520,180 T1000,160 L1000,260 L0,260 Z" fill={t.h1} />
            <path d="M0,210 Q320,185 620,215 T1000,198 L1000,260 L0,260 Z" fill={t.h2} />
            <path d="M0,238 Q300,222 650,240 T1000,230 L1000,260 L0,260 Z" fill={t.h3} />
            <circle cx="710" cy="56" r="8" fill="#fb7185" />
            <path d="M680,108 Q695,96 710,108" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.65" />
          </>
        ) : (
          <>
            <path d="M0,165 Q240,115 510,160 T1000,135 L1000,260 L0,260 Z" fill={t.h1} opacity="0.85" />
            <path d="M0,200 Q300,158 610,202 T1000,180 L1000,260 L0,260 Z" fill={t.h2} opacity="0.92" />
            <path d="M0,232 Q360,205 700,232 T1000,218 L1000,260 L0,260 Z" fill={t.h3} />
          </>
        )}
      </svg>

      <div className="relative z-10 flex flex-col gap-4 p-5 text-white sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div className="min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/85">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-serif-display text-[36px] leading-[1.02] text-white sm:text-[46px]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-xl text-xs text-white/85 sm:text-[13.5px]">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {milestones.length > 0 && (
        <div className="relative z-10 grid grid-cols-2 gap-2 px-5 pb-5 sm:flex sm:flex-wrap sm:gap-2.5 sm:px-7 sm:pb-6">
          {milestones.map((m) => (
            <div
              key={m.label}
              className="min-w-[130px] flex-1 rounded-2xl border border-white/25 bg-white/15 px-3 py-2 text-white backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                <span className="truncate">{m.label}</span>
                <span className="tabular-nums text-white">{m.value}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white transition-all duration-500"
                  style={{ width: `${Math.max(0, Math.min(100, m.pct))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
