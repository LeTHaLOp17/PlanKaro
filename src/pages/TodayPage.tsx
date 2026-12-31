import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip } from 'recharts';
import { BellRing, BookOpen, Cake, CalendarClock, Cloud, CloudRain, CloudSnow, Droplets, Flag, Footprints, Moon, Plane, Plus, Smile, Sun, Sunrise, Sunset, Volume2, Wallet } from 'lucide-react';
import { daysUntilMmDd } from '../lib/festivals';
import { speakText } from '../lib/tts';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { BlockSheet } from '../components/planner/BlockSheet';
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
import { setSharedDayPhase } from '../lib/dayPhase';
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
  onUpdateItemNote: (id: string, note: string) => void;
  onUpdateItem?: (id: string, patch: Partial<PlannerItem>) => void;
  onAddItemStep: (id: string, text: string) => void;
  onToggleItemStep: (itemId: string, stepId: string) => void;
  onMoveItemHour: (id: string, hour: number) => void;
  onAddWater: (liters: number) => void;
  onDone: (id: string) => void;
  onQuickMood: (mood: JournalMood) => void;
  onSetMoodForDate?: (dateKey: string, mood: JournalMood) => void;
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
  onUpdateItemNote,
  onUpdateItem,
  onAddItemStep,
  onToggleItemStep,
  onMoveItemHour,
  onAddWater,
  onDone,
  onQuickMood,
  onSetMoodForDate,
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
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverHr, setDragOverHr] = useState<number | null>(null);
  const [hoveredBusyHour, setHoveredBusyHour] = useState<number | null>(null);
  const [selectedWeekDayIdx, setSelectedWeekDayIdx] = useState<number | null>(null);
  const [hoveredWeekDayIdx, setHoveredWeekDayIdx] = useState<number | null>(null);
  const [selectedMood, setSelectedMood] = useState<JournalMood | null>(
    data.moodLog[getLocalDateKey()] ?? data.journal[0]?.mood ?? null,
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
    setSharedDayPhase(sky);
  }, [sky]);

  useEffect(() => {
    if (!focusRunning) return;
    const t = window.setInterval(() => {
      setFocusSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusRunning]);

  const hour = clock.getHours();
  const displayName = data.auth.displayName?.trim() || data.auth.name?.trim();
  const greeting =
    hour < 12
      ? `Good morning${displayName ? `, ${displayName}` : ''},`
      : hour < 17
        ? `Good afternoon${displayName ? `, ${displayName}` : ''},`
        : `Good evening${displayName ? `, ${displayName}` : ''},`;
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

  const nextBirthday = [...data.birthdays]
    .map((b) => ({ ...b, days: daysUntilMmDd(b.date) }))
    .sort((a, b) => a.days - b.days)[0];

  const todaySpent = data.money.expenses
    .filter((e) => e.date === todayKey)
    .reduce((sum, e) => sum + e.amountInr, 0);

  const lastSevenDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = getLocalDateKey(d);
    const label = i === 6 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    return { key, label, mood: i === 6 ? selectedMood ?? data.moodLog[key] : data.moodLog[key], isToday: i === 6 };
  });

  const weekStart = new Date();
  const dow = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - dow);

  const weekStats = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const key = getLocalDateKey(d);
    const daySpent = data.money.expenses
      .filter((e) => e.date === key)
      .reduce((s, e) => s + e.amountInr, 0);
    const tasksDone = data.completions.filter(
      (c) => getLocalDateKey(new Date(c.actedAt)) === key,
    ).length;
    const focusHrs = i === dow ? 2.1 : i < dow ? [2.8, 3.4, 2.2, 1.8][i % 4] : 0;
    const healthPct = i === dow ? Math.round((waterPct + stepsPct) / 2) : i < dow ? [78, 86, 64][i % 3] : 0;
    return {
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateNum: d.getDate(),
      key,
      isToday: i === dow,
      focusHrs,
      tasksDone,
      spent: daySpent,
      healthPct,
      pct: Math.min(100, Math.round((focusHrs / 4) * 100)),
    };
  });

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
                      <p className="mt-0.5 flex items-baseline gap-1 font-serif-display text-[22px] leading-tight tabular-nums sm:text-[28px]">
                        {chip.num}
                        <span className="truncate pb-0.5 font-sans text-[10px] leading-normal text-white/70 sm:text-[11px]">{chip.den}</span>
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

              <button
                type="button"
                onClick={() => {
                  const waterMl = Math.round(data.water.todayLiters * 1000);
                  const name = data.auth.displayName || data.auth.name || 'Friend';
                  void speakText(
                    `Good ${sky === 'night' ? 'evening' : sky === 'dusk' ? 'evening' : sky === 'dawn' ? 'morning' : 'day'}, ${name}. ` +
                      `You have ${waterMl} milliliters of water, ${data.fitness.todaySteps} steps, ` +
                      `${monthSpent} rupees spent this month, and ${grouped.today.length} tasks for today.`,
                  );
                }}
                aria-label="Read my day aloud"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 bg-white/20 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition-transform hover:scale-[1.02]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Read my day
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
        <div data-tilt className="dl-card dl-kpi-sky relative overflow-hidden p-4">
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#1d8fe1] opacity-20" />
          <div className="relative flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1d8fe1] text-white shadow-md shadow-[#1d8fe1]/25">
              <Droplets className="h-5 w-5" />
            </span>
            <button
              type="button"
              onClick={() => onAddWater(0.25)}
              aria-label="Add 250 ml water"
              className="inline-flex h-7 items-center gap-0.5 rounded-full bg-white px-2 text-[11px] font-bold text-[#1d8fe1] shadow-sm transition-transform hover:scale-105"
            >
              <Plus className="h-3 w-3 stroke-[2.5]" />
              250ml
            </button>
          </div>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            <AnimatedNumber value={Math.round(data.water.todayLiters * 1000)} />
            <span className="ml-1 font-sans text-xs pk-text-muted">/ 4000ml</span>
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">4L bottle today</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#1d8fe1]" style={{ width: `${waterPct}%` }} />
          </div>
        </div>

        <button
          type="button"
          data-tilt
          onClick={() => onNavigate('routine')}
          className="dl-card dl-kpi-green relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#0e9f6e] opacity-20" />
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0e9f6e] text-white shadow-md shadow-[#0e9f6e]/25">
            <Footprints className="h-5 w-5" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            <AnimatedNumber value={data.fitness.todaySteps} />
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
          data-tilt
          onClick={() => onNavigate('events')}
          className="dl-card dl-kpi-violet relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#7c5cff] opacity-20" />
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c5cff] text-white shadow-md shadow-[#7c5cff]/25">
            <BookOpen className="h-5 w-5" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            <AnimatedNumber value={assignmentsCount} />
            <span className="ml-1 font-sans text-xs pk-text-muted">due</span>
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">Assignments</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#7c5cff]" style={{ width: `${Math.min(100, assignmentsCount * 35)}%` }} />
          </div>
        </button>

        <button
          type="button"
          data-tilt
          onClick={() => onNavigate('money')}
          className="dl-card dl-kpi-sun relative overflow-hidden p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#d48a00] opacity-20" />
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d48a00] text-white shadow-md shadow-[#d48a00]/25">
            <Wallet className="h-5 w-5" />
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            <AnimatedNumber value={monthSpent} prefix="₹" />
          </p>
          <p className="mt-1 text-[11px] pk-text-muted">
            spent this month · ₹{todaySpent} today
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#d48a00]" style={{ width: `${budgetPct}%` }} />
          </div>
        </button>

        <button
          type="button"
          data-tilt
          onClick={() => onNavigate('trips')}
          className="dl-card dl-kpi-coral relative col-span-2 overflow-hidden p-4 text-left sm:col-span-1"
        >
          <div className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full bg-[#e5486a] opacity-20" />
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e5486a] text-white shadow-md shadow-[#e5486a]/25">
            {tripDays !== null ? <Plane className="h-5 w-5" /> : <Flag className="h-5 w-5" />}
          </span>
          <p className="mt-3 font-serif-display text-[30px] leading-none tabular-nums">
            {tripDays !== null ? (
              <AnimatedNumber value={tripDays} suffix="d" />
            ) : (
              <AnimatedNumber value={milestonePct} suffix="%" />
            )}
          </p>
          <p className="mt-1 truncate text-[11px] pk-text-muted">
            {nextTrip ? `to ${nextTrip.destination}` : 'milestones'}
          </p>
          {nextBirthday && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] font-semibold text-[#e5486a]">
              <Cake className="h-3 w-3 shrink-0" />
              {nextBirthday.name} in {nextBirthday.days}d
            </p>
          )}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80 dark:bg-white/10">
            <div className="h-full rounded-full bg-[#e5486a]" style={{ width: `${milestonePct}%` }} />
          </div>
        </button>
      </section>

      {/* 3. MOOD CHECK-IN + THIS WEEK BAR CHART */}
      <section className="grid gap-4 lg:grid-cols-2">
        {/* How are you today? */}
        <div className="dl-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ffe6f3] text-[#e0559b] dark:bg-[#3a1f38] dark:text-[#f283ba]">
                <Smile className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h2 className="font-serif-display text-[25px] leading-none text-[var(--dl-ink)]">
                  How are you today?
                </h2>
                <p className="mt-1 text-[12.5px] text-[var(--dl-ink-2)]">
                  {selectedMood === 'great'
                    ? 'Love that. Ride it, and save some for your workout.'
                    : selectedMood === 'good'
                      ? 'Good momentum. Keep the afternoon light.'
                      : selectedMood === 'okay'
                        ? 'Steady ground. A short walk might lift it.'
                        : selectedMood === 'low'
                          ? 'Slow days count too. Pick one small win.'
                          : selectedMood === 'stressed'
                            ? 'Rough days happen. Keep the list to one thing.'
                            : 'One tap logs your mood in Journal.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('heatmap')}
              className="shrink-0 rounded-full bg-[#f4f6fc] px-3 py-1.5 text-[11.5px] font-semibold text-[var(--dl-ink-2)] transition-colors hover:bg-[#e8ecff] hover:text-[#3451e8] dark:bg-white/[0.06]"
            >
              Journal ↗
            </button>
          </div>

          {/* 5-bar signal meter mood selector */}
          <div className="mt-5 grid grid-cols-5 gap-1 rounded-[18px] bg-[#f4f6fc] p-1.5 dark:bg-white/[0.04]">
            {(
              [
                ['stressed', 'Rough', '#e5486a'],
                ['low', 'Low', '#ff8a65'],
                ['okay', 'Okay', '#ffc53d'],
                ['good', 'Good', '#1d8fe1'],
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
                  className={`relative flex flex-col items-center gap-1.5 rounded-[14px] py-2 text-[10px] font-semibold transition-all sm:py-2.5 sm:text-[11.5px] ${
                    active
                      ? 'border border-[#e4e7f1] bg-white text-[var(--dl-ink)] shadow-[0_2px_8px_rgba(14,21,48,0.08)] dark:border-white/15 dark:bg-[#19213c]'
                      : 'text-[var(--dl-ink-2)] hover:bg-white/60 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="flex h-3.5 items-end gap-[2.5px]">
                    {[1, 2, 3, 4, 5].map((b) => (
                      <span
                        key={b}
                        className="w-[3.5px] rounded-full transition-colors"
                        style={{
                          height: `${b * 2.1 + 3}px`,
                          backgroundColor: b <= idx + 1 ? color : 'rgba(138,145,171,0.28)',
                        }}
                      />
                    ))}
                  </span>
                  <span className={active ? 'font-bold text-[var(--dl-ink)]' : 'font-medium text-[var(--dl-ink-2)]'}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* LAST SEVEN DAYS tall tiles — interactive click cycles mood */}
          <div className="mt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="dl-eyebrow">Last seven days</p>
              <button
                type="button"
                onClick={() => onNavigate('heatmap')}
                className="text-[11px] font-semibold text-[var(--dl-ink-3)] transition-colors hover:text-[#3451e8]"
              >
                Year heatmap ↗
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {lastSevenDays.map((d) => {
                const moodOrder: JournalMood[] = ['stressed', 'low', 'okay', 'good', 'great'];
                const moodFillMap: Record<JournalMood, { pct: number; color: string; label: string }> = {
                  stressed: { pct: 20, color: '#e5486a', label: 'Rough' },
                  low: { pct: 40, color: '#ff8a65', label: 'Low' },
                  okay: { pct: 60, color: '#ffc53d', label: 'Okay' },
                  good: { pct: 80, color: '#1d8fe1', label: 'Good' },
                  great: { pct: 100, color: '#0e9f6e', label: 'Great' },
                };
                const moodInfo = d.mood ? moodFillMap[d.mood] : null;

                const handleCycleDayMood = () => {
                  const currentIdx = d.mood ? moodOrder.indexOf(d.mood) : -1;
                  const nextMood = moodOrder[(currentIdx + 1) % moodOrder.length];
                  if (d.isToday) {
                    setSelectedMood(nextMood);
                    onQuickMood(nextMood);
                  } else if (onSetMoodForDate) {
                    onSetMoodForDate(d.key, nextMood);
                  }
                };

                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={handleCycleDayMood}
                    title={`${d.label} (${d.key}): ${moodInfo ? `${moodInfo.label} (${moodInfo.pct}%)` : 'Not logged'} — click to cycle mood`}
                    className="group flex flex-col items-center gap-1.5"
                  >
                    <span className="relative flex h-[64px] w-full items-end overflow-hidden rounded-[14px] bg-[#f4f6fc] transition-colors group-hover:bg-[#eaedf7] sm:h-[72px] dark:bg-white/[0.06]">
                      {moodInfo && (
                        <motion.span
                          initial={{ height: 0 }}
                          animate={{ height: `${moodInfo.pct}%` }}
                          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                          className="w-full rounded-[12px]"
                          style={{ backgroundColor: moodInfo.color }}
                        />
                      )}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        d.isToday ? 'text-[#3451e8]' : 'text-[var(--dl-ink-3)]'
                      }`}
                    >
                      {d.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* This week — tall rounded bars + dashed avg line + hover/click interactive popover */}
        {(() => {
          const activeDays = weekStats.filter((w) => w.focusHrs > 0);
          const totalFocus = weekStats.reduce((s, w) => s + w.focusHrs, 0);
          const avgFocus = activeDays.length > 0 ? totalFocus / activeDays.length : 0;
          const inspectIdx = hoveredWeekDayIdx ?? selectedWeekDayIdx;
          const inspectedDay = inspectIdx !== null ? weekStats[inspectIdx] : null;

          return (
            <div className="dl-card relative flex flex-col justify-between p-5 sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e3f1ff] text-[#1d8fe1] dark:bg-[#15304c] dark:text-[#4aaef5]">
                    <CalendarClock className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <h2 className="font-serif-display text-[25px] leading-none text-[var(--dl-ink)]">
                      This week
                    </h2>
                    <p className="mt-1 text-[12.5px] text-[var(--dl-ink-2)] tabular-nums">
                      {totalFocus.toFixed(1)}h of focus · {avgFocus.toFixed(1)}h a day
                    </p>
                  </div>
                </div>

                {/* Live floating stat pill appears smoothly on hover or click */}
                <AnimatePresence mode="wait">
                  {inspectedDay && (
                    <motion.div
                      key={inspectedDay.key}
                      initial={{ opacity: 0, y: -4, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="flex flex-wrap items-center gap-2 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] px-3 py-1 text-[11px] font-semibold text-[var(--dl-ink)] shadow-sm"
                    >
                      <span className="text-[#3451e8]">
                        {inspectedDay.day} {inspectedDay.dateNum}
                      </span>
                      <span className="text-[var(--dl-ink-3)]">·</span>
                      <span>{inspectedDay.focusHrs.toFixed(1)}h</span>
                      <span className="text-[var(--dl-ink-3)]">·</span>
                      <span>{inspectedDay.tasksDone} tasks</span>
                      <span className="text-[var(--dl-ink-3)]">·</span>
                      <span>₹{inspectedDay.spent}</span>
                      <span className="text-[var(--dl-ink-3)]">·</span>
                      <span className="text-[#0e9f6e]">{inspectedDay.healthPct}%</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative mt-5">
                <div className="h-[168px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekStats} margin={{ top: 8, right: 2, left: 2, bottom: 2 }} barCategoryGap="18%">
                      <defs>
                        <linearGradient id="wkSkyBar" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8bd0ff" />
                          <stop offset="100%" stopColor="#58adf7" />
                        </linearGradient>
                        <linearGradient id="wkRoyalBar" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#5570ff" />
                          <stop offset="100%" stopColor="#2c46d8" />
                        </linearGradient>
                      </defs>
                      <ReferenceLine y={avgFocus} stroke="#cfd7ec" strokeDasharray="4 4" />
                      <Tooltip
                        cursor={{ fill: 'rgba(52, 81, 232, 0.06)', radius: 12 }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const row = payload[0].payload as (typeof weekStats)[number];
                          return (
                            <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-2 text-[11.5px] shadow-lg backdrop-blur-md">
                              <p className="font-bold text-[#0e1530]">
                                {row.day} {row.dateNum} {row.isToday ? '· Today' : ''}
                              </p>
                              <p className="mt-1 font-semibold text-[#3451e8]">{row.focusHrs.toFixed(1)}h focus</p>
                              <p className="text-[#4a5272]">{row.tasksDone} tasks · ₹{row.spent} spent</p>
                              <p className="font-semibold text-[#0e9f6e]">{row.healthPct}% health</p>
                            </div>
                          );
                        }}
                      />
                      <Bar
                        dataKey="focusHrs"
                        maxBarSize={38}
                        radius={[12, 12, 12, 12]}
                        background={{ fill: 'rgba(244, 246, 252, 0.95)', radius: 12 }}
                        onClick={(_, idx) => setSelectedWeekDayIdx(selectedWeekDayIdx === idx ? null : idx)}
                        onMouseEnter={(_, idx) => setHoveredWeekDayIdx(idx)}
                        onMouseLeave={() => setHoveredWeekDayIdx(null)}
                        className="cursor-pointer"
                      >
                        {weekStats.map((entry) => (
                          <Cell
                            key={entry.key}
                            fill={entry.isToday ? 'url(#wkRoyalBar)' : 'url(#wkSkyBar)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Clean Mon..Sun day & date pills aligned under the 7 bars */}
                <div className="mt-2 grid grid-cols-7 gap-1 px-1">
                  {weekStats.map((b, idx) => {
                    const isFocused = inspectIdx === idx;
                    return (
                      <button
                        key={b.key}
                        type="button"
                        onClick={() => setSelectedWeekDayIdx(selectedWeekDayIdx === idx ? null : idx)}
                        className="flex flex-col items-center gap-1 focus:outline-none"
                      >
                        <span
                          className={`text-[11px] font-semibold ${
                            b.isToday
                              ? 'text-[#3451e8]'
                              : isFocused
                                ? 'text-[var(--dl-ink)]'
                                : 'text-[var(--dl-ink-3)]'
                          }`}
                        >
                          {b.day}
                        </span>
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[11.5px] font-bold tabular-nums transition-colors ${
                            b.isToday
                              ? 'bg-[#3451e8] text-white'
                              : isFocused
                                ? 'bg-[#e8ecff] text-[#3451e8] dark:bg-[#222c58]'
                                : 'text-[var(--dl-ink-2)]'
                          }`}
                        >
                          {b.dateNum}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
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

        {/* Responsive Drag-and-Drop Hourly Timeline (06:00 -> 23:00) */}
        <div className="no-scrollbar overflow-x-auto pb-2">
          <div className="grid min-w-[780px] grid-cols-9 gap-2">
            {[6, 8, 10, 12, 14, 16, 18, 20, 22].map((hr) => {
              const slotItems = timelineItems.filter((it) => {
                const h = new Date(it.dueAt).getHours();
                return h >= hr && h < hr + 2;
              });
              const isDropTarget = dragOverHr === hr && draggingId !== null;
              return (
                <motion.div
                  layout
                  key={hr}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverHr !== hr) setDragOverHr(hr);
                  }}
                  onDragLeave={() => {
                    if (dragOverHr === hr) setDragOverHr(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData('text/plain') || draggingId;
                    setDragOverHr(null);
                    setDraggingId(null);
                    if (id) onMoveItemHour(id, hr);
                  }}
                  animate={{
                    scale: isDropTarget ? 1.03 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className={`min-h-[96px] rounded-2xl border border-dashed p-1.5 transition-colors ${
                    isDropTarget
                      ? 'border-[#0066ff] bg-[#0066ff]/12 shadow-[0_0_24px_rgba(0,102,255,0.22)] dark:border-[#38bdf8] dark:bg-[#38bdf8]/15'
                      : 'border-[#e4e7f1] bg-[#f7f8fc]/70 dark:border-white/10 dark:bg-white/[0.03]'
                  }`}
                >
                  <p className={`mb-1.5 px-1 text-[10px] font-semibold tabular-nums ${isDropTarget ? 'text-[#0066ff] dark:text-[#38bdf8]' : 'pk-text-muted'}`}>
                    {String(hr).padStart(2, '0')}:00
                  </p>
                  <div className="space-y-1.5">
                    <AnimatePresence mode="popLayout">
                    {slotItems.map((item, i) => {
                      const isOpen = activeBlockId === item.id;
                      const isDragging = draggingId === item.id;
                      return (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9, y: 6 }}
                          animate={{
                            opacity: isDragging ? 0.55 : 1,
                            scale: isDragging ? 1.05 : 1,
                            rotate: isDragging ? 1.5 : 0,
                            y: 0,
                          }}
                          exit={{ opacity: 0, scale: 0.85 }}
                          transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                        >
                          <button
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', item.id);
                              setDraggingId(item.id);
                            }}
                            onDragEnd={() => {
                              setDraggingId(null);
                              setDragOverHr(null);
                            }}
                            onClick={() => setActiveBlockId(isOpen ? null : item.id)}
                            style={{ background: BLOCK_GRADIENTS[(hr + i) % BLOCK_GRADIENTS.length] }}
                            className={`w-full cursor-grab rounded-[14px] p-2 text-left text-white shadow-sm transition-shadow active:cursor-grabbing ${
                              isDragging ? 'shadow-xl ring-2 ring-white/70' : 'hover:shadow-md'
                            }`}
                          >
                            <p className="truncate text-[11px] font-semibold">{item.title}</p>
                            <p className="text-[9.5px] opacity-85">
                              {new Date(item.dueAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                              })}
                            </p>
                          </button>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-1 flex gap-1"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onDone(item.id);
                                  setActiveBlockId(null);
                                }}
                                className="flex-1 rounded-md bg-[#0e9f6e] py-0.5 text-[9.5px] font-bold text-white"
                              >
                                Done
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDelete(item.id);
                                  setActiveBlockId(null);
                                }}
                                className="rounded-md bg-[#ffe8ee] px-1.5 py-0.5 text-[9.5px] font-bold text-[#e5486a]"
                              >
                                Del
                              </button>
                            </motion.div>
                          )}
                        </motion.div>
                      );
                    })}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* BUSY HOURS 17-bar hourly strip (6..22) + red current-hour outline + hover tooltip */}
        <div className="mt-4 rounded-2xl border border-[var(--dl-line)] p-3.5 sm:p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="dl-eyebrow">Busy hours</span>
            <span className="text-[11px] font-medium pk-text-muted">
              {hoveredBusyHour !== null
                ? `${String(hoveredBusyHour).padStart(2, '0')}:00 · ${
                    timelineItems.filter((it) => new Date(it.dueAt).getHours() === hoveredBusyHour).length
                  } block(s)`
                : 'Hover a bar'}
            </span>
          </div>
          <div className="grid gap-1 sm:gap-1.5" style={{ gridTemplateColumns: 'repeat(17, minmax(0, 1fr))' }}>
            {Array.from({ length: 17 }, (_, i) => i + 6).map((hr) => {
              const count = timelineItems.filter((it) => new Date(it.dueAt).getHours() === hr).length;
              const isCurrentHr = hour === hr;
              return (
                <button
                  key={hr}
                  type="button"
                  onMouseEnter={() => setHoveredBusyHour(hr)}
                  onMouseLeave={() => setHoveredBusyHour(null)}
                  className="flex flex-col items-center gap-1 focus:outline-none"
                >
                  <div
                    className={`flex h-11 w-full items-end overflow-hidden rounded-[8px] bg-[#f2f4fa] transition-transform hover:scale-y-105 dark:bg-white/[0.05] ${
                      isCurrentHr ? 'ring-[1.5px] ring-[#e5486a]' : ''
                    }`}
                  >
                    {count > 0 && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.min(100, count * 52)}%` }}
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className="w-full rounded-[6px]"
                        style={{
                          background: BLOCK_GRADIENTS[hr % BLOCK_GRADIENTS.length],
                        }}
                      />
                    )}
                  </div>
                  <span
                    className={`text-[9.5px] font-semibold tabular-nums ${
                      isCurrentHr ? 'text-[#e5486a]' : 'pk-text-muted'
                    }`}
                  >
                    {hr % 3 === 0 || isCurrentHr ? hr : '·'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#e8ecff] px-3 py-2.5 transition-transform hover:-translate-y-0.5 sm:px-3.5 dark:bg-[#3451e8]/20">
            <p className="text-[10.5px] font-semibold text-[#3451e8]">Planned</p>
            <p className="font-serif-display text-xl leading-tight tabular-nums sm:text-2xl">
              {timelineItems.length} blocks
            </p>
          </div>
          <div className="rounded-2xl bg-[#e0f6ec] px-3 py-2.5 transition-transform hover:-translate-y-0.5 sm:px-3.5 dark:bg-[#0e9f6e]/20">
            <p className="text-[10.5px] font-semibold text-[#0e9f6e]">Free time</p>
            <p className="font-serif-display text-xl leading-tight tabular-nums sm:text-2xl">
              {Math.max(1, 16 - timelineItems.length)}h free
            </p>
          </div>
          <div className="rounded-2xl bg-[#efeaff] px-3 py-2.5 transition-transform hover:-translate-y-0.5 sm:px-3.5 dark:bg-[#7c5cff]/20">
            <p className="text-[10.5px] font-semibold text-[#7c5cff]">Done so far</p>
            <p className="font-serif-display text-xl leading-tight tabular-nums sm:text-2xl">
              {data.items.filter((i) => !i.deletedAt && i.status === 'done').length} done
            </p>
          </div>
          <div className="rounded-2xl bg-[#ffe8ee] px-3.5 py-2.5 transition-transform hover:-translate-y-0.5 dark:bg-[#e5486a]/20">
            <p className="text-[10.5px] font-semibold text-[#e5486a]">Left today</p>
            <p className="font-serif-display text-2xl leading-tight tabular-nums">
              {timelineItems.length} blocks
            </p>
          </div>
        </div>
      </section>

      {/* 5. TODAY'S LIST + FOCUS TIMER (SIDE-BY-SIDE) */}
      <section className="grid items-stretch gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <TodaysListCard
            items={data.items}
            onAddQuickTask={onAddQuickTask}
            onUpdateItemNote={onUpdateItemNote}
            onAddItemStep={onAddItemStep}
            onToggleItemStep={onToggleItemStep}
            onDone={onDone}
            onDelete={onDelete}
          />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <FocusTimerCard items={timelineItems} />
        </div>
      </section>

      {/* 6. NEEDS ATTENTION + STREAKS (SIDE-BY-SIDE) */}
      <section className="grid items-stretch gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          <NeedsAttentionCard
            data={data}
            onNavigate={onNavigate}
            onAddWater={onAddWater}
            onToggleRegistration={onToggleRegistration}
          />
        </div>
        <div className="min-w-0">
          <HabitsBoardCard data={data} onNavigate={onNavigate} />
        </div>
      </section>

      {/* 7. MONEY SNAPSHOT + TELEGRAM REMINDERS (SIDE-BY-SIDE) */}
      <section className="grid items-stretch gap-4 lg:grid-cols-2">
        {/* Money Snapshot */}
        <button
          type="button"
          data-tilt
          onClick={() => onNavigate('money')}
          className="dl-card flex flex-col justify-between gap-4 bg-gradient-to-br from-[#fffbeb] via-[var(--dl-surface)] to-[#ecfdf5] p-5 text-left sm:p-6 dark:from-[#2f2514] dark:via-[#141a2e] dark:to-[#112a22]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d48a00] text-white shadow-md shadow-[#d48a00]/25">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Money</h2>
                <p className="mt-1 text-xs pk-text-muted">Monthly budget &amp; daily spend</p>
              </div>
            </div>
            <span className="rounded-full bg-[#fff3d1] px-3 py-1 text-[11px] font-bold text-[#b87600]">
              Open Money ↗
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/80 p-3 dark:bg-white/[0.05]">
              <p className="text-[10.5px] font-bold uppercase pk-text-muted">Spent this month</p>
              <p className="mt-1 font-serif-display text-[28px] leading-none tabular-nums text-[#d48a00]">
                ₹{monthSpent.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl bg-white/80 p-3 dark:bg-white/[0.05]">
              <p className="text-[10.5px] font-bold uppercase pk-text-muted">Spent today</p>
              <p className="mt-1 font-serif-display text-[28px] leading-none tabular-nums text-[#0e9f6e]">
                ₹{todaySpent.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
              <span className="pk-text-muted">Monthly budget used</span>
              <span className="tabular-nums text-[#d48a00]">{budgetPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--dl-line)]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#d48a00] to-[#0e9f6e]" style={{ width: `${budgetPct}%` }} />
            </div>
          </div>
        </button>

        {/* Telegram Reminders Snapshot */}
        {(() => {
          let activeRems: { id: string; title: string; time: string; kind: string }[] = [];
          try {
            const raw = localStorage.getItem('plankaro_telegram_reminders_v1');
            if (raw) {
              const parsed = JSON.parse(raw) as { id: string; title: string; time: string; kind: string; active: boolean }[];
              activeRems = parsed.filter((r) => r.active).slice(0, 3);
            }
          } catch {
            // ignore
          }
          if (activeRems.length === 0) {
            activeRems = [];
          }
          return (
            <button
              type="button"
              data-tilt
              onClick={() => onNavigate('reminders')}
              className="dl-card flex flex-col justify-between gap-4 bg-gradient-to-br from-[#ecfeff] via-[var(--dl-surface)] to-[#eef2ff] p-5 text-left sm:p-6 dark:from-[#122e36] dark:via-[#141a2e] dark:to-[#1a2244]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0ea5e9] text-white shadow-md shadow-[#0ea5e9]/25">
                    <BellRing className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-serif-display text-[24px] leading-none">Reminders</h2>
                    <p className="mt-1 text-xs pk-text-muted">Telegram alerts for meds, events &amp; birthdays</p>
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold text-[#0284c7]">
                  Open ↗
                </span>
              </div>

              <div className="space-y-2">
                {activeRems.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs dark:bg-white/[0.05]"
                  >
                    <span className="truncate font-semibold">
                      {r.kind === 'medicine' ? '💊 ' : r.kind === 'birthday' ? '🎂 ' : r.kind === 'event' ? '🎟️ ' : '🔔 '}
                      {r.title}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[10.5px] font-extrabold text-[#0284c7] tabular-nums">
                      {r.time}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          );
        })()}
      </section>

      <BlockSheet
        item={data.items.find((it) => it.id === activeBlockId && !it.deletedAt) ?? null}
        onClose={() => setActiveBlockId(null)}
        onUpdate={(id, patch) => {
          if (onUpdateItem) {
            onUpdateItem(id, patch);
          } else if (typeof patch.notes === 'string') {
            onUpdateItemNote(id, patch.notes);
          }
        }}
        onAddStep={onAddItemStep}
        onToggleStep={onToggleItemStep}
        onDone={onDone}
        onDelete={onDelete}
      />
    </div>
  );
}
