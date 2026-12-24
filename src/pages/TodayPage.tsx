import { useEffect, useState } from 'react';
import { BookOpen, CalendarClock, Cloud, CloudRain, CloudSnow, Droplets, Flag, Footprints, Moon, Plane, Plus, Smile, Sun, Sunrise, Sunset, Wallet } from 'lucide-react';
import DayDial from '../components/planner/DayDial';
import DayScene, {
  PHASE_HOUR,
  phaseFor,
  type Phase,
  type Weather,
} from '../components/planner/DayScene';
import {
  FocusTimerCard,
  HabitsBoardCard,
  NeedsAttentionCard,
  TodaysListCard,
} from '../components/planner/TodayWidgets';
import { getLocalDateKey, type GroupedItems } from '../lib/schedule';
import type { ItemType, JournalMood, PlanKaroData, PlannerItem, TabKey } from '../types';

type SkyMode = Phase;

const WEATHER_LIST: { id: Weather; label: string; temp: number; Icon: typeof Sun }[] = [
  { id: 'clear', label: 'clear', temp: 14, Icon: Sun },
  { id: 'cloudy', label: 'cloudy', temp: 11, Icon: Cloud },
  { id: 'rain', label: 'rain', temp: 9, Icon: CloudRain },
  { id: 'snow', label: 'snow', temp: -1, Icon: CloudSnow },
];

interface TodayPageProps {
  data: PlanKaroData;
  grouped: GroupedItems;
  eventsCount: number;
  assignmentsCount: number;
  onNavigate: (tab: TabKey) => void;
  onQuickAdd: (type?: ItemType) => void;
  onAddQuickTask: (title: string) => void;
  onAddWater: (liters: number) => void;
  onDone: (id: string) => void;
  onQuickMood: (mood: JournalMood) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration: (id: string) => void;
  onAdvanceLinkedIn: (id: string) => void;
}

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

export function TodayPage({
  data,
  grouped,
  eventsCount,
  assignmentsCount,
  onNavigate,
  onQuickAdd,
  onAddQuickTask,
  onAddWater,
  onDone,
  onQuickMood,
  onSnooze,
  onDelete,
  onToggleRegistration,
}: TodayPageProps) {
  const [pinnedSky, setPinnedSky] = useState<SkyMode | null>(null);
  const [wxIdx, setWxIdx] = useState(0);
  const [hop, setHop] = useState(0);
  const [clock, setClock] = useState(() => new Date());
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(24 * 60);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState<JournalMood | null>(
    data.journal[0]?.mood ?? null,
  );
  const realMin = clock.getHours() * 60 + clock.getMinutes();
  const sky = pinnedSky ?? phaseFor(realMin);
  const sceneMin = pinnedSky ? PHASE_HOUR[pinnedSky] : realMin;
  const weather = WEATHER_LIST[wxIdx];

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
  ]
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .slice(0, 6);
  const focusMin = Math.floor(focusSeconds / 60);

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
      {/* 1. EXACT DayScene Paper-Cut Hero + Live Weather + 24h DayDial */}
      <div
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          setHop((h) => h + 1);
        }}
        className="cursor-pointer"
        title="Tap the sky"
      >
        <DayScene phase={sky} minutes={sceneMin} weather={weather.id} hop={hop} className="min-h-[340px] sm:min-h-[410px]">
          <div className="flex h-full min-h-[340px] flex-col justify-between p-4 sm:min-h-[410px] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/90">
                <span className="h-2 w-2 rounded-full bg-[#e5486a]" />
                LIVE · {liveDate}
              </p>
              <button
                type="button"
                onClick={() => setWxIdx((w) => (w + 1) % WEATHER_LIST.length)}
                title="Tap to change weather"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold tabular-nums text-white backdrop-blur-md transition-colors hover:bg-white/25 sm:px-3.5 sm:text-[12px]"
              >
                <weather.Icon className="h-3.5 w-3.5" />
                {liveTime} · {weather.temp}° {weather.label}
              </button>
            </div>

            <div className="my-4 flex flex-col gap-5 sm:my-5 sm:gap-6 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 space-y-4 sm:space-y-5">
                <div>
                  <h1 className="font-serif-display text-[40px] leading-[0.98] text-white sm:text-[56px] lg:text-[62px]">
                    {greeting}
                    <br />
                    <span className="italic">PlanKaro.</span>
                  </h1>
                  <p className="mt-2 text-[12.5px] text-white/85 sm:text-[13px]">
                    Hover or tap an arc on the dial to preview that block.
                  </p>
                </div>

                <div className="grid max-w-md grid-cols-3 gap-2 sm:gap-2.5">
                  {[
                    {
                      label: 'Left',
                      num: grouped.overdue.length + grouped.today.length + grouped.upcoming.length,
                      den: `/ ${Math.max(1, data.items.filter((i) => !i.deletedAt).length)}`,
                      pct: Math.min(
                        100,
                        Math.round(
                          ((grouped.overdue.length + grouped.today.length + grouped.upcoming.length) /
                            Math.max(1, data.items.filter((i) => !i.deletedAt).length)) *
                            100,
                        ),
                      ),
                    },
                    {
                      label: 'Events',
                      num: eventsCount,
                      den: 'upcoming',
                      pct: Math.min(100, eventsCount * 25),
                    },
                    {
                      label: 'Goals',
                      num: doneMSteps,
                      den: `/ ${totalMSteps}`,
                      pct: milestonePct,
                    },
                  ].map((chip) => (
                    <div
                      key={chip.label}
                      className="min-w-0 rounded-2xl border border-white/25 bg-white/12 px-2.5 py-2 text-white backdrop-blur-md sm:px-3.5 sm:py-2.5"
                    >
                      <p className="truncate text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white/75 sm:text-[10px]">
                        {chip.label}
                      </p>
                      <p className="mt-0.5 flex items-baseline gap-1 font-serif-display text-[22px] leading-none tabular-nums sm:text-[28px]">
                        {chip.num}
                        <span className="truncate font-sans text-[10px] text-white/70 sm:text-[11px]">{chip.den}</span>
                      </p>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/20">
                        <div className="h-full rounded-full bg-white" style={{ width: `${chip.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="self-center">
                <div className="sm:hidden">
                  <DayDial
                    items={timelineItems}
                    minutes={sceneMin}
                    focusRunning={focusRunning}
                    focusMin={focusMin}
                    onToggleFocus={() => setFocusRunning((r) => !r)}
                    size={216}
                  />
                </div>
                <div className="hidden sm:block">
                  <DayDial
                    items={timelineItems}
                    minutes={sceneMin}
                    focusRunning={focusRunning}
                    focusMin={focusMin}
                    onToggleFocus={() => setFocusRunning((r) => !r)}
                    size={268}
                  />
                </div>
              </div>
            </div>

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
                    onClick={() => setPinnedSky(pinnedSky === mode ? null : mode)}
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
        </DayScene>
      </div>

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
          onClick={() => onNavigate('events')}
          className="dl-card dl-kpi-violet relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#7c5cff] opacity-20" />
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#7c5cff] text-white shadow-sm">
            <BookOpen className="h-4 w-4" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            {assignmentsCount}
            <span className="ml-1 font-sans text-xs pk-text-muted">due</span>
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">Assignments</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#7c5cff]" style={{ width: `${Math.min(100, assignmentsCount * 35)}%` }} />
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
          className="dl-card dl-kpi-coral relative col-span-2 overflow-hidden p-4 text-left sm:col-span-1"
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
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (timelineItems[0]) onSnooze(timelineItems[0].id, 15);
              }}
              className="h-9 rounded-full border border-[#e4e7f1] bg-white px-4 text-xs font-semibold pk-text-secondary hover:border-[#3451e8] hover:text-[#3451e8] dark:border-white/15 dark:bg-white/[0.06]"
            >
              Running late
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd('task')}
              className="h-9 rounded-full px-4 text-xs font-semibold text-white shadow-sm hover:opacity-95"
              style={{ background: 'linear-gradient(135deg, #3451e8, #7c5cff)' }}
            >
              ✦ Plan my day
            </button>
          </div>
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

      {/* 5. EXACT BELOW-THE-FOLD DAY PLANNER PRO STACK */}
      <TodaysListCard
        items={data.items}
        onAddQuickTask={onAddQuickTask}
        onDone={onDone}
        onDelete={onDelete}
      />

      <FocusTimerCard items={timelineItems} />

      <NeedsAttentionCard
        data={data}
        onNavigate={onNavigate}
        onAddWater={onAddWater}
        onToggleRegistration={onToggleRegistration}
      />

      <HabitsBoardCard data={data} />
    </div>
  );
}
