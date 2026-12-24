import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Droplets,
  Flag,
  Footprints,
  Linkedin,
  Moon,
  Pause,
  Plane,
  Play,
  Plus,
  Smile,
  Sun,
  Sunrise,
  Sunset,
  Wallet,
} from 'lucide-react';
import { getLocalDateKey, type GroupedItems } from '../lib/schedule';
import type { ItemType, JournalMood, PlanKaroData, PlannerItem, TabKey } from '../types';

type SkyMode = 'dawn' | 'day' | 'dusk' | 'night';

interface TodayPageProps {
  data: PlanKaroData;
  grouped: GroupedItems;
  eventsCount: number;
  linkedinActiveCount: number;
  onNavigate: (tab: TabKey) => void;
  onQuickAdd: (type?: ItemType) => void;
  onAddWater: (liters: number) => void;
  onDone: (id: string) => void;
  onQuickMood: (mood: JournalMood) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration: (id: string) => void;
  onAdvanceLinkedIn: (id: string) => void;
}

const SKY_PALETTE: Record<
  SkyMode,
  {
    top: string;
    mid: string;
    bottom: string;
    hill1: string;
    hill2: string;
    hill3: string;
    orb: string;
    stars: boolean;
  }
> = {
  dawn: {
    top: '#3b4f9b',
    mid: '#f4a28c',
    bottom: '#fde6b8',
    hill1: '#7e5c8e',
    hill2: '#4d4a7a',
    hill3: '#2e355e',
    orb: '#fff1c1',
    stars: false,
  },
  day: {
    top: '#6cc0ff',
    mid: '#a6dcff',
    bottom: '#dff3ff',
    hill1: '#95d99c',
    hill2: '#55b87e',
    hill3: '#2f8564',
    orb: '#fff6c8',
    stars: false,
  },
  dusk: {
    top: '#2e3570',
    mid: '#8e5199',
    bottom: '#f29e7e',
    hill1: '#593e7a',
    hill2: '#393269',
    hill3: '#22264d',
    orb: '#ffd8a8',
    stars: true,
  },
  night: {
    top: '#182154',
    mid: '#2d3f8f',
    bottom: '#3a4aa3',
    hill1: '#2e3c8f',
    hill2: '#48329b',
    hill3: '#1e437a',
    orb: '#fef7dc',
    stars: true,
  },
};

const BLOCK_GRADIENTS = [
  'linear-gradient(150deg, #2fd39a, #0e9f6e)',
  'linear-gradient(150deg, #4f6bff, #2f45d6)',
  'linear-gradient(150deg, #9a7dff, #6a4ae8)',
  'linear-gradient(150deg, #ff8fa6, #e5486a)',
  'linear-gradient(150deg, #ffd25e, #f5a700)',
  'linear-gradient(150deg, #5ec8ff, #1d8fe1)',
  'linear-gradient(150deg, #ff9ccf, #e0559b)',
  'linear-gradient(150deg, #3a4370, #0e1530)',
];

function getInitialSky(): SkyMode {
  const h = new Date().getHours();
  if (h >= 5 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}

export function TodayPage({
  data,
  grouped,
  eventsCount,
  linkedinActiveCount,
  onNavigate,
  onQuickAdd,
  onAddWater,
  onDone,
  onQuickMood,
  onSnooze,
  onDelete,
}: TodayPageProps) {
  const [sky, setSky] = useState<SkyMode>(getInitialSky);
  const [clock, setClock] = useState(() => new Date());
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(24 * 60);
  const [hoveredArcIdx, setHoveredArcIdx] = useState<number | null>(null);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState<JournalMood | null>(
    data.journal[0]?.mood ?? null,
  );

  useEffect(() => {
    const t = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!focusRunning) return;
    const t = window.setInterval(() => {
      setFocusSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusRunning]);

  const pal = SKY_PALETTE[sky];
  const hour = clock.getHours();
  const greeting =
    hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';
  const liveDate = clock.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const liveTime = clock.toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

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
  const totalMSteps = data.milestones.reduce((s, m) => s + m.steps.length, 0);
  const doneMSteps = data.milestones.reduce((s, m) => s + m.steps.filter((x) => x.done).length, 0);
  const milestonePct = totalMSteps > 0 ? Math.round((doneMSteps / totalMSteps) * 100) : 0;
  const budgetPct = Math.min(
    100,
    Math.max(0, Math.round((remainingBudget / Math.max(1, data.money.monthlyBudgetInr)) * 100)),
  );

  const nextTrip = data.trips[0];
  const tripDays = nextTrip
    ? Math.max(
        0,
        Math.ceil(
          (new Date(`${nextTrip.startDate}T00:00:00`).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : null;

  const timelineItems: PlannerItem[] = [
    ...grouped.overdue,
    ...grouped.today,
    ...grouped.upcoming,
  ].slice(0, 6);
  const currentBlock = timelineItems[0];
  const dialBlock =
    hoveredArcIdx !== null && timelineItems[hoveredArcIdx]
      ? timelineItems[hoveredArcIdx]
      : currentBlock;
  const focusMin = Math.floor(focusSeconds / 60);

  const ARC_COLORS = ['#2fd39a', '#4f6bff', '#9a7dff', '#ff8fa6', '#f5a700', '#5ec8ff'];

  const weekBars = [
    { day: 'Mon', pct: 68 },
    { day: 'Tue', pct: 82 },
    { day: 'Wed', pct: 46 },
    { day: 'Thu', pct: 32, active: true },
    { day: 'Fri', pct: 0 },
    { day: 'Sat', pct: 0 },
    { day: 'Sun', pct: 0 },
  ];

  return (
    <div className="animate-page-in space-y-5">
      {/* 1. EXACT HERO BANNER (4 Sky Modes + Frosted Chips + 24h Circular Dial) */}
      <section className="relative min-h-[390px] overflow-hidden rounded-[28px] shadow-[0_20px_50px_-24px_rgba(14,21,48,0.45)]">
        <svg
          viewBox="0 0 960 430"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="dlSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.top} />
              <stop offset="58%" stopColor={pal.mid} />
              <stop offset="100%" stopColor={pal.bottom} />
            </linearGradient>
          </defs>
          <rect width="960" height="430" fill="url(#dlSkyGrad)" />
          {/* Twinkling stars */}
          {pal.stars &&
            [
              [120, 65, 2],
              [230, 110, 1.5],
              [340, 48, 2.2],
              [490, 90, 1.4],
              [560, 42, 2],
              [670, 82, 1.6],
              [820, 56, 2],
              [910, 115, 1.5],
            ].map(([cx, cy, r], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill="#fff"
                className="dl-star"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
            ))}
          {/* Sun / Moon with halo */}
          <circle cx="440" cy="96" r="66" fill={pal.orb} opacity="0.22" />
          <circle cx="440" cy="96" r="30" fill={pal.orb} />
          {/* Layered paper-cut rolling hills */}
          <path d="M0,260 Q220,200 470,245 T960,225 L960,430 L0,430 Z" fill={pal.hill1} />
          <path d="M0,308 Q280,250 560,305 T960,275 L960,430 L0,430 Z" fill={pal.hill2} />
          <path d="M0,355 Q310,310 640,360 T960,340 L960,430 L0,430 Z" fill={pal.hill3} />
          {/* Minimalist stylized trees */}
          <circle cx="490" cy="360" r="14" fill="#8b5cf6" opacity="0.85" />
          <rect x="488.5" y="372" width="3" height="14" fill="#1e1b4b" />
          <circle cx="410" cy="378" r="11" fill="#34d399" opacity="0.85" />
          <rect x="408.8" y="388" width="2.4" height="10" fill="#1e1b4b" />
          <polygon points="365,332 353,365 377,365" fill="#fb7185" opacity="0.8" />
        </svg>

        <div className="relative z-10 flex h-full min-h-[390px] flex-col justify-between p-6 sm:p-8">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/85">
              <span className="h-2 w-2 rounded-full bg-[#e5486a]" />
              LIVE · {liveDate}
            </p>
            <div className="rounded-full border border-white/20 bg-white/15 px-3.5 py-1 text-[11px] font-semibold tabular-nums text-white backdrop-blur-md">
              {liveTime} · {sky}
            </div>
          </div>

          {/* Center split: Greeting + Chips | 24h Circular Dial */}
          <div className="my-5 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-5">
              <div>
                <h1 className="font-serif-display text-[48px] leading-[0.98] text-white sm:text-[62px]">
                  {greeting}
                  <br />
                  <span className="italic">PlanKaro.</span>
                </h1>
                <p className="mt-2.5 text-[13px] text-white/80">
                  Tap the dial to start a calm deep focus session.
                </p>
              </div>

              {/* 3 frosted chips */}
              <div className="grid max-w-md grid-cols-3 gap-2.5">
                {[
                  { label: 'Left', num: grouped.today.length + grouped.overdue.length, den: `/ ${Math.max(1, data.items.length)}`, pct: Math.min(100, (grouped.today.length / Math.max(1, data.items.length)) * 100) },
                  { label: 'Events', num: eventsCount, den: 'upcoming', pct: Math.min(100, eventsCount * 25) },
                  { label: 'Goals', num: doneMSteps, den: `/ ${totalMSteps}`, pct: milestonePct },
                ].map((chip) => (
                  <div
                    key={chip.label}
                    className="rounded-2xl border border-white/25 bg-white/12 px-3.5 py-2.5 text-white backdrop-blur-md"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/75">
                      {chip.label}
                    </p>
                    <p className="mt-0.5 flex items-baseline gap-1 font-serif-display text-[28px] leading-none tabular-nums">
                      {chip.num}
                      <span className="font-sans text-[11px] text-white/70">{chip.den}</span>
                    </p>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/20">
                      <div className="h-full rounded-full bg-white" style={{ width: `${chip.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 24h Focus Dial — hover/tap any arc to preview that block */}
            <div className="relative flex h-[238px] w-[238px] shrink-0 items-center justify-center self-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md sm:h-[256px] sm:w-[256px]">
              <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="120" cy="120" r="98" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="14" />
                {timelineItems.map((item, idx) => {
                  const segLen = 74;
                  const gap = 22;
                  const offset = -(idx * (segLen + gap) + 12);
                  const isHovered = hoveredArcIdx === idx;
                  return (
                    <circle
                      key={item.id}
                      cx="120"
                      cy="120"
                      r="98"
                      fill="none"
                      stroke={isHovered ? ARC_COLORS[idx % ARC_COLORS.length] : 'rgba(255,255,255,0.62)'}
                      strokeWidth={isHovered ? '17' : '11'}
                      strokeLinecap="round"
                      strokeDasharray={`${segLen} 616`}
                      strokeDashoffset={offset}
                      className="cursor-pointer transition-all duration-200"
                      onMouseEnter={() => setHoveredArcIdx(idx)}
                      onMouseLeave={() => setHoveredArcIdx(null)}
                      onClick={() => setHoveredArcIdx(isHovered ? null : idx)}
                    />
                  );
                })}
              </svg>
              <button
                type="button"
                onClick={() => setFocusRunning((r) => !r)}
                className="relative z-10 flex h-[156px] w-[156px] flex-col items-center justify-center rounded-full bg-white/95 p-3 text-center text-[#0e1530] shadow-xl transition-transform hover:scale-[1.03]"
              >
                <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#e5486a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e5486a]" />
                  {hoveredArcIdx !== null ? 'Preview' : focusRunning ? 'Focusing' : 'Now'}
                </p>
                <p className="mt-0.5 line-clamp-1 max-w-[125px] text-[11px] font-semibold">
                  {dialBlock ? dialBlock.title : 'Focus session'}
                </p>
                <p className="mt-1 font-serif-display text-[32px] leading-none tabular-nums">
                  {hoveredArcIdx !== null && dialBlock
                    ? new Date(dialBlock.dueAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })
                    : `${focusMin}m`}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#3451e8] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  {focusRunning ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                  {focusRunning ? 'Pause' : 'Start'}
                </span>
              </button>
            </div>
          </div>

          {/* Bottom controls row: Close the day + Sky Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#0e1530] shadow-sm transition-transform hover:scale-[1.02]"
            >
              <Moon className="h-3.5 w-3.5" />
              Close the day
            </button>

            <div className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 p-1 backdrop-blur-md">
              {(
                [
                  ['dawn', Sunrise],
                  ['day', Sun],
                  ['dusk', Sunset],
                  ['night', Moon],
                ] as const
              ).map(([mode, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSky(mode)}
                  aria-label={`${mode} sky`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                    sky === mode ? 'bg-white text-[#0e1530]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXACT 5 PASTEL KPI CARDS WITH CLIPPED CORNER CIRCLES */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="dl-card dl-kpi-sky relative overflow-hidden p-4">
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#1d8fe1] opacity-20" />
          <div className="relative flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#1d8fe1] text-white shadow-sm">
              <Droplets className="h-4 w-4" />
            </span>
            <button
              type="button"
              onClick={() => onAddWater(1)}
              aria-label="Add 1L bottle"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1d8fe1] shadow-sm transition-transform hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            </button>
          </div>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            {data.water.todayLiters.toFixed(1)}
            <span className="ml-1 font-sans text-xs pk-text-muted">
              / {data.water.dailyGoalL.toFixed(0)}L
            </span>
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">1L bottles today</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#1d8fe1]" style={{ width: `${waterPct}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="dl-card dl-kpi-green relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#0e9f6e] opacity-20" />
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#0e9f6e] text-white shadow-sm">
            <Footprints className="h-4 w-4" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            {data.fitness.todaySteps.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">
            of {(data.fitness.stepGoal / 1000).toFixed(0)}k steps
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#0e9f6e]" style={{ width: `${stepsPct}%` }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('linkedin')}
          className="dl-card dl-kpi-violet relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#7c5cff] opacity-20" />
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#7c5cff] text-white shadow-sm">
            <Linkedin className="h-4 w-4" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            {linkedinActiveCount}
            <span className="ml-1 font-sans text-xs pk-text-muted">posts</span>
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">LinkedIn pipeline</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full w-2/3 rounded-full bg-[#7c5cff]" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('money')}
          className="dl-card dl-kpi-sun relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#d48a00] opacity-20" />
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#d48a00] text-white shadow-sm">
            <Wallet className="h-4 w-4" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            ₹{Math.abs(remainingBudget).toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">
            {remainingBudget >= 0 ? 'left this month' : 'over budget'}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#d48a00]" style={{ width: `${budgetPct}%` }} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('trips')}
          className="dl-card dl-kpi-coral relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#e5486a] opacity-20" />
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#e5486a] text-white shadow-sm">
            {tripDays !== null ? <Plane className="h-4 w-4" /> : <Flag className="h-4 w-4" />}
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            {tripDays !== null ? `${tripDays}d` : `${milestonePct}%`}
          </p>
          <p className="mt-1 truncate text-[11px] pk-text-muted">
            {nextTrip ? `to ${nextTrip.destination}` : 'milestones'}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#e5486a]" style={{ width: `${milestonePct}%` }} />
          </div>
        </button>
      </section>

      {/* 3. MOOD CHECK-IN + THIS WEEK BAR CHART */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="dl-card p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffe8ee] text-[#e5486a]">
                <Smile className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[22px] leading-none">How are you today?</h2>
                <p className="mt-1 text-xs pk-text-muted">One tap logs your mood in Journal.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="rounded-full bg-[#f7f8fc] px-3 py-1 text-[11px] font-semibold pk-text-secondary hover:text-[#3451e8] dark:bg-white/[0.06]"
            >
              Journal ↗
            </button>
          </div>

          <div className="mt-5 grid grid-cols-5 gap-2 rounded-2xl bg-[#f7f8fc] p-2 dark:bg-white/[0.04]">
            {(
              [
                ['stressed', 'Rough', '#e5486a'],
                ['low', 'Low', '#f5a700'],
                ['okay', 'Okay', '#1d8fe1'],
                ['good', 'Good', '#7c5cff'],
                ['great', 'Great', '#0e9f6e'],
              ] as const
            ).map(([key, label, color], idx) => {
              const active = selectedMood === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedMood(key);
                    onQuickMood(key);
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl py-2.5 text-[11px] font-semibold transition-all ${
                    active ? 'bg-white shadow-sm dark:bg-[#19213c]' : 'hover:bg-white/60 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="flex items-end gap-0.5 h-3.5">
                    {[1, 2, 3, 4].map((b) => (
                      <span
                        key={b}
                        className="w-1 rounded-full"
                        style={{
                          height: `${b * 3 + 2}px`,
                          backgroundColor: b <= idx + 1 ? color : 'rgba(138,145,171,0.25)',
                        }}
                      />
                    ))}
                  </span>
                  <span className={active ? 'text-[#0e1530] dark:text-white' : 'pk-text-muted'}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dl-card p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e3f1ff] text-[#1d8fe1]">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[22px] leading-none">This week</h2>
              <p className="mt-1 text-xs pk-text-muted">Focus rhythm &amp; completed blocks</p>
            </div>
          </div>

          <div className="mt-5 grid h-[92px] grid-cols-7 items-end gap-2.5">
            {weekBars.map((b) => (
              <div key={b.day} className="flex h-full flex-col items-center justify-end gap-1.5">
                <div className="flex h-full w-full items-end overflow-hidden rounded-xl bg-[#f2f4fa] dark:bg-white/[0.05]">
                  {b.pct > 0 && (
                    <div
                      className={`w-full rounded-xl ${b.active ? 'bg-[#3451e8]' : 'bg-[#7dc4ff]'}`}
                      style={{ height: `${b.pct}%` }}
                    />
                  )}
                </div>
                <span className={`text-[11px] font-semibold ${b.active ? 'text-[#3451e8]' : 'pk-text-muted'}`}>
                  {b.day}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. "YOUR DAY" GLOSSY PILL TIMELINE */}
      <section className="dl-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#e8ecff] text-[#3451e8]">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">Your day</h2>
              <p className="mt-1 text-xs pk-text-muted">
                {timelineItems.length} blocks · tap any block to mark done
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onQuickAdd('task')}
            className="rounded-full border border-[#e4e7f1] bg-[#f7f8fc] px-3.5 py-1.5 text-[11px] font-semibold pk-text-secondary hover:border-[#3451e8] hover:text-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
          >
            + Add block
          </button>
        </div>

        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-2">
          {timelineItems.map((item, i) => {
            const isOpen = activeBlockId === item.id;
            return (
              <div key={item.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveBlockId(isOpen ? null : item.id)}
                  style={{ background: BLOCK_GRADIENTS[i % BLOCK_GRADIENTS.length] }}
                  className={`min-w-[180px] rounded-[18px] p-3.5 text-left text-white shadow-md transition-transform hover:-translate-y-0.5 ${
                    i === 0 ? 'ring-2 ring-[#0e1530] ring-offset-2 dark:ring-white dark:ring-offset-[#13192e]' : ''
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/85">
                    {new Date(item.dueAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {i === 0 ? ' · Next' : ''}
                  </p>
                  <p className="mt-1 truncate text-[13px] font-semibold">{item.title}</p>
                </button>
                {isOpen && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-[#f7f8fc] p-1.5 dark:bg-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => {
                        onDone(item.id);
                        setActiveBlockId(null);
                      }}
                      className="rounded-lg bg-[#0e9f6e] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSnooze(item.id, 15);
                        setActiveBlockId(null);
                      }}
                      className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0e1530] shadow-sm dark:bg-[#19213c] dark:text-white"
                    >
                      +15m
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(item.id);
                        setActiveBlockId(null);
                      }}
                      className="ml-auto rounded-lg px-2 py-1 text-[11px] font-semibold text-[#e5486a]"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
