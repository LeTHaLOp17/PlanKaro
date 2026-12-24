import { useEffect, useState } from 'react';
import {
  Droplets,
  Flag,
  Footprints,
  Linkedin,
  Pause,
  Play,
  Plus,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { formatPace, getLocalDateKey, type GroupedItems } from '../lib/schedule';
import type { ItemType, PlanKaroData, PlannerItem, TabKey } from '../types';

interface TodayPageProps {
  data: PlanKaroData;
  grouped: GroupedItems;
  eventsCount: number;
  linkedinActiveCount: number;
  onNavigate: (tab: TabKey) => void;
  onQuickAdd: (type?: ItemType) => void;
  onAddWater: (liters: number) => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration: (id: string) => void;
  onAdvanceLinkedIn: (id: string) => void;
}

const PILL_COLORS = [
  'bg-emerald-400 text-emerald-950',
  'bg-[#3B5BFD] text-white',
  'bg-violet-500 text-white',
  'bg-rose-400 text-white',
  'bg-amber-400 text-amber-950',
  'bg-sky-400 text-sky-950',
];

export function TodayPage({
  data,
  grouped,
  eventsCount,
  linkedinActiveCount,
  onNavigate,
  onQuickAdd,
  onAddWater,
  onDone,
}: TodayPageProps) {
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(80 * 60); // 1h 20m

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  const focusHrs = Math.floor(focusSeconds / 3600);
  const focusMins = Math.floor((focusSeconds % 3600) / 60);
  const focusLabel = focusHrs > 0 ? `${focusHrs}h ${focusMins}m` : `${focusMins}m`;

  const todayKey = getLocalDateKey();
  const monthPrefix = todayKey.slice(0, 7);
  const monthSpent = data.money.expenses
    .filter((e) => e.date.startsWith(monthPrefix))
    .reduce((sum, e) => sum + e.amountInr, 0);
  const remainingBudget = data.money.monthlyBudgetInr - monthSpent;

  const waterPct = Math.min(
    100,
    Math.round((data.water.todayLiters / Math.max(0.5, data.water.dailyGoalL)) * 100),
  );
  const stepsPct = Math.min(
    100,
    Math.round((data.fitness.todaySteps / Math.max(1, data.fitness.stepGoal)) * 100),
  );
  const totalStepsM = data.milestones.reduce((s, m) => s + m.steps.length, 0);
  const doneStepsM = data.milestones.reduce((s, m) => s + m.steps.filter((x) => x.done).length, 0);
  const milestonePct = totalStepsM > 0 ? Math.round((doneStepsM / totalStepsM) * 100) : 0;
  const budgetPct = Math.min(
    100,
    Math.max(0, Math.round((remainingBudget / Math.max(1, data.money.monthlyBudgetInr)) * 100)),
  );
  const latestRun = data.fitness.runs[0];

  const timelineItems: PlannerItem[] = [
    ...grouped.overdue,
    ...grouped.today,
    ...grouped.upcoming,
  ].slice(0, 6);

  const morning = timelineItems.filter((i) => new Date(i.dueAt).getHours() < 12);
  const afternoon = timelineItems.filter((i) => {
    const h = new Date(i.dueAt).getHours();
    return h >= 12 && h < 17;
  });
  const evening = timelineItems.filter((i) => new Date(i.dueAt).getHours() >= 17);

  const renderRow = (label: string, sub: string, items: PlannerItem[], offset: number) => (
    <div className="flex flex-col gap-2 border-t border-slate-100 py-3 dark:border-slate-800/80 sm:flex-row sm:items-center">
      <div className="w-28 shrink-0">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{label}</p>
        <p className="text-[11px] pk-text-muted">{sub}</p>
      </div>
      <div className="flex flex-1 flex-wrap gap-2">
        {items.length === 0 ? (
          <span className="rounded-xl border border-dashed border-slate-200 px-3 py-1.5 text-[11px] pk-text-muted dark:border-slate-700">
            Free slot
          </span>
        ) : (
          items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onDone(item.id)}
              title="Tap to mark done"
              className={`rounded-2xl px-3.5 py-2 text-left text-xs font-bold shadow-sm transition-transform hover:-translate-y-0.5 ${
                PILL_COLORS[(idx + offset) % PILL_COLORS.length]
              }`}
            >
              <span className="block max-w-[190px] truncate">{item.title}</span>
              <span className="block text-[10px] font-medium opacity-85">
                {new Date(item.dueAt).toLocaleTimeString('en-IN', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="animate-page-in space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_290px]">
        {/* MAIN COLUMN */}
        <div className="min-w-0 space-y-5">
          {/* Illustrated Sunrise Landscape Hero Banner */}
          <section className="relative overflow-hidden rounded-[26px] shadow-xl shadow-blue-900/15">
            {/* SVG Illustrated Landscape Backdrop */}
            <svg
              viewBox="0 0 1000 320"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="pkSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="55%" stopColor="#7DD3FC" />
                  <stop offset="100%" stopColor="#FEF08A" />
                </linearGradient>
                <linearGradient id="pkHill1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#EAB308" />
                </linearGradient>
                <linearGradient id="pkHill2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ADE80" />
                  <stop offset="100%" stopColor="#16A34A" />
                </linearGradient>
                <linearGradient id="pkWater" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B5BFD" />
                  <stop offset="100%" stopColor="#1E3A8A" />
                </linearGradient>
              </defs>
              <rect width="1000" height="320" fill="url(#pkSky)" />
              {/* Warm glowing sun */}
              <circle cx="320" cy="118" r="56" fill="#FEF9C3" opacity="0.5" />
              <circle cx="320" cy="118" r="36" fill="#FEF08A" />
              {/* Rolling hills */}
              <path d="M0,185 Q240,125 520,175 T1000,150 L1000,320 L0,320 Z" fill="url(#pkHill1)" />
              <path d="M0,215 Q290,155 590,215 T1000,190 L1000,320 L0,320 Z" fill="url(#pkHill2)" />
              {/* Calm lake edge */}
              <path d="M0,278 Q500,262 1000,282 L1000,320 L0,320 Z" fill="url(#pkWater)" />
              {/* Tiny minimalist trees */}
              <circle cx="620" cy="222" r="11" fill="#7C3AED" />
              <rect x="618.5" y="232" width="3" height="10" fill="#3F2E21" />
              <circle cx="660" cy="212" r="9" fill="#0EA5E9" />
              <rect x="658.5" y="220" width="3" height="9" fill="#3F2E21" />
              <circle cx="910" cy="210" r="13" fill="#15803D" />
              <rect x="908.5" y="222" width="3" height="11" fill="#3F2E21" />
              {/* Soft balloon */}
              <circle cx="440" cy="86" r="10" fill="#FB7185" />
              <path d="M437,96 L443,96 L441,102 L439,102 Z" fill="#FDE68A" />
            </svg>

            <div className="relative z-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/90 drop-shadow-sm">
                    {dateLabel}
                  </p>
                  <h1 className="mt-1 font-serif-display text-4xl italic leading-none text-white drop-shadow sm:text-5xl">
                    {greeting}
                  </h1>
                  <p className="font-serif-display text-4xl leading-none text-white drop-shadow sm:text-5xl">
                    PlanKaro.
                  </p>
                </div>

                {/* Inner Frosted Glass Stat Chips */}
                <div className="flex flex-wrap gap-2.5">
                  <div className="min-w-[82px] rounded-2xl border border-white/35 bg-white/25 px-3.5 py-2 text-white backdrop-blur-md">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                      Left
                    </p>
                    <p className="text-xl font-extrabold leading-tight tabular-nums">
                      {grouped.today.length + grouped.overdue.length}
                    </p>
                  </div>
                  <div className="min-w-[82px] rounded-2xl border border-white/35 bg-white/25 px-3.5 py-2 text-white backdrop-blur-md">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                      Events
                    </p>
                    <p className="text-xl font-extrabold leading-tight tabular-nums">
                      {eventsCount}
                    </p>
                  </div>
                  <div className="min-w-[82px] rounded-2xl border border-white/35 bg-white/25 px-3.5 py-2 text-white backdrop-blur-md">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                      Goals
                    </p>
                    <p className="text-xl font-extrabold leading-tight tabular-nums">
                      {milestonePct}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Circular Focus Dial */}
              <button
                type="button"
                onClick={() => setFocusRunning((r) => !r)}
                className="group relative flex h-36 w-36 shrink-0 flex-col items-center justify-center self-start rounded-full border-4 border-white/80 bg-white/90 text-slate-900 shadow-2xl backdrop-blur-md transition-transform hover:scale-[1.03] sm:self-center"
              >
                <svg viewBox="0 0 120 120" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(15,23,42,0.08)" strokeWidth="7" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#3B5BFD"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="110 216"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="55 271"
                    strokeDashoffset="-125"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="48 278"
                    strokeDashoffset="-195"
                  />
                </svg>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {focusRunning ? 'Focusing' : 'Deep Focus'}
                </span>
                <span className="font-display text-2xl font-extrabold tabular-nums">
                  {focusLabel}
                </span>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {focusRunning ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                  {focusRunning ? 'Pause' : 'Start'}
                </span>
              </button>
            </div>
          </section>

          {/* 5 Pastel-Tinted Mini KPI Cards */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-[20px] border border-sky-200/80 bg-gradient-to-br from-sky-50 to-white p-3.5 shadow-sm dark:border-sky-900/50 dark:from-sky-950/50 dark:to-slate-900">
              <div className="flex items-center justify-between">
                <Droplets className="h-4 w-4 text-sky-500" />
                <button
                  type="button"
                  onClick={() => onAddWater(1)}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white hover:bg-sky-600"
                  aria-label="Add 1L bottle"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-2 font-display text-xl font-extrabold tabular-nums">
                {data.water.todayLiters.toFixed(1)}L
              </p>
              <p className="text-[11px] font-medium pk-text-muted">
                of {data.water.dailyGoalL.toFixed(1)}L bottle
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sky-100 dark:bg-sky-950">
                <div className="h-full rounded-full bg-sky-500" style={{ width: `${waterPct}%` }} />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="rounded-[20px] border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-white p-3.5 text-left shadow-sm dark:border-emerald-900/50 dark:from-emerald-950/50 dark:to-slate-900"
            >
              <Footprints className="h-4 w-4 text-emerald-600" />
              <p className="mt-2 font-display text-xl font-extrabold tabular-nums">
                {data.fitness.todaySteps.toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] font-medium pk-text-muted">steps today</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${stepsPct}%` }} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('linkedin')}
              className="rounded-[20px] border border-violet-200/80 bg-gradient-to-br from-violet-50 to-white p-3.5 text-left shadow-sm dark:border-violet-900/50 dark:from-violet-950/50 dark:to-slate-900"
            >
              <Linkedin className="h-4 w-4 text-violet-600" />
              <p className="mt-2 font-display text-xl font-extrabold tabular-nums">
                {linkedinActiveCount}
              </p>
              <p className="text-[11px] font-medium pk-text-muted">posts in queue</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-violet-100 dark:bg-violet-950">
                <div className="h-full w-2/3 rounded-full bg-violet-500" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('money')}
              className="rounded-[20px] border border-amber-200/80 bg-gradient-to-br from-amber-50 to-white p-3.5 text-left shadow-sm dark:border-amber-900/50 dark:from-amber-950/50 dark:to-slate-900"
            >
              <Wallet className="h-4 w-4 text-amber-600" />
              <p className="mt-2 font-display text-xl font-extrabold tabular-nums">
                ₹{Math.abs(remainingBudget).toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] font-medium pk-text-muted">
                {remainingBudget >= 0 ? 'safe left' : 'over cap'}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-amber-100 dark:bg-amber-950">
                <div className="h-full rounded-full bg-amber-500" style={{ width: `${budgetPct}%` }} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('milestones')}
              className="rounded-[20px] border border-rose-200/80 bg-gradient-to-br from-rose-50 to-white p-3.5 text-left shadow-sm dark:border-rose-900/50 dark:from-rose-950/50 dark:to-slate-900"
            >
              <Flag className="h-4 w-4 text-rose-500" />
              <p className="mt-2 font-display text-xl font-extrabold tabular-nums">
                {milestonePct}%
              </p>
              <p className="text-[11px] font-medium pk-text-muted">milestones</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-rose-100 dark:bg-rose-950">
                <div className="h-full rounded-full bg-rose-500" style={{ width: `${milestonePct}%` }} />
              </div>
            </button>
          </section>

          {/* Visual Day Timeline ("Your day") */}
          <section className="pk-card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-3xl leading-none">Your day</h2>
                <p className="mt-1 text-xs pk-text-muted">
                  Tap any block to mark it done · {timelineItems.length} scheduled
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickAdd('task')}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B5BFD] to-violet-600 px-4 text-xs font-bold text-white shadow-md shadow-indigo-500/25 hover:opacity-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Plan my day
              </button>
            </div>

            {renderRow('Morning', '06:00 – 12:00', morning, 0)}
            {renderRow('Afternoon', '12:00 – 17:00', afternoon, 2)}
            {renderRow('Evening', '17:00 – 23:00', evening, 4)}
          </section>
        </div>

        {/* RIGHT RAIL ("Coming up next" + Daily Goal Rings) */}
        <aside className="space-y-4">
          <section className="pk-card space-y-3 p-5">
            <h2 className="font-serif-display text-2xl leading-none">Coming up next</h2>
            <div className="space-y-2.5">
              {timelineItems.slice(0, 4).map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onDone(item.id)}
                  className="flex w-full items-stretch gap-3 rounded-2xl bg-slate-50/90 p-3 text-left transition-colors hover:bg-blue-50/70 dark:bg-slate-800/60"
                >
                  <span
                    className={`w-1 shrink-0 rounded-full ${
                      i === 0
                        ? 'bg-[#3B5BFD]'
                        : i === 1
                          ? 'bg-emerald-500'
                          : i === 2
                            ? 'bg-violet-500'
                            : 'bg-amber-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{item.title}</p>
                    <p className="mt-0.5 text-[11px] pk-text-muted">
                      {new Date(item.dueAt).toLocaleTimeString('en-IN', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="pk-card space-y-3 p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider pk-text-muted">
              Daily Goal Rings
            </h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Water', pct: waterPct, color: '#0EA5E9' },
                { label: 'Steps', pct: stepsPct, color: '#10B981' },
                { label: 'Goals', pct: milestonePct, color: '#7C3AED' },
              ].map((ring) => (
                <div key={ring.label} className="flex flex-col items-center">
                  <div className="relative h-14 w-14">
                    <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                      <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="3.5" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14.5"
                        fill="none"
                        stroke={ring.color}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={`${(ring.pct / 100) * 91.1} 91.1`}
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-extrabold tabular-nums">
                      {ring.pct}%
                    </span>
                  </div>
                  <span className="mt-1 text-[11px] font-semibold pk-text-muted">{ring.label}</span>
                </div>
              ))}
            </div>
            {latestRun && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                Last run: {latestRun.distanceKm} km ·{' '}
                {formatPace(latestRun.distanceKm, latestRun.durationMinutes)}
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
