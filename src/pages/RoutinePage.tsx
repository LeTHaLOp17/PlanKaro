import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Check,
  Droplets,
  Dumbbell,
  Footprints,
  Minus,
  Moon,
  Pill,
  Plus,
  RotateCcw,
  Sun,
  Timer,
  Trash2,
} from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { formatPace, formatSpeedKmh } from '../lib/schedule';
import type { FitnessState, ItemType, PlannerItem, RunLog, WaterSettings } from '../types';

interface RoutinePageProps {
  items: PlannerItem[];
  water: WaterSettings;
  fitness: FitnessState;
  onAddWater: (liters: number) => void;
  onResetWater: () => void;
  onAddSteps: (steps: number) => void;
  onSetSteps: (steps: number) => void;
  onAddRun: (run: Omit<RunLog, 'id'>) => void;
  onDeleteRun: (id: string) => void;
  onQuickAdd: (type: ItemType) => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
}

type MuscleKey = 'shoulders' | 'chest' | 'arms' | 'core' | 'back' | 'legs';

const MUSCLE_META: Record<MuscleKey, { label: string; color: string; soft: string }> = {
  shoulders: { label: 'Shoulders', color: '#f59e0b', soft: '#fef3c7' },
  chest: { label: 'Chest', color: '#e5486a', soft: '#ffe8ee' },
  arms: { label: 'Arms', color: '#7c5cff', soft: '#efeaff' },
  core: { label: 'Core', color: '#0e9f6e', soft: '#e0f6ec' },
  back: { label: 'Back', color: '#1d8fe1', soft: '#e3f1ff' },
  legs: { label: 'Legs', color: '#3451e8', soft: '#e8ecff' },
};

const DEFAULT_EXERCISES: {
  id: string;
  name: string;
  detail: string;
  sets: number;
  muscles: MuscleKey[];
  color: string;
}[] = [
  { id: 'ex1', name: 'Push-ups', detail: '3 × 12 reps · Chest, Arms', sets: 3, muscles: ['chest', 'arms'], color: '#e5486a' },
  { id: 'ex2', name: 'Dumbbell press', detail: '3 × 10 × 8 kg · Shoulders, Arms', sets: 3, muscles: ['shoulders', 'arms'], color: '#d48a00' },
  { id: 'ex3', name: 'Bent-over row', detail: '3 × 10 × 10 kg · Back, Arms', sets: 3, muscles: ['back', 'arms'], color: '#1d8fe1' },
  { id: 'ex4', name: 'Plank', detail: '3 × 45 sec · Core', sets: 3, muscles: ['core'], color: '#0e9f6e' },
  { id: 'ex5', name: 'Goblet squat', detail: '2 × 12 × 12 kg · Legs, Core', sets: 2, muscles: ['legs', 'core'], color: '#3451e8' },
];

const SLEEP_NIGHTS_KEY = 'plankaro_sleep_v1';

function fmtMinutes(total: number): string {
  const m = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function RoutinePage({
  items,
  water,
  fitness,
  onAddWater,
  onResetWater,
  onAddSteps,
  onSetSteps,
  onAddRun,
  onDeleteRun,
  onQuickAdd,
  onDone,
  onSnooze,
  onDelete,
}: RoutinePageProps) {
  const [distInput, setDistInput] = useState('5');
  const [timeInput, setTimeInput] = useState('28');
  const [runNote, setRunNote] = useState('');
  const [stepAdjustInput, setStepAdjustInput] = useState('500');

  // Interactive Gym state
  const [doneSets, setDoneSets] = useState<Record<string, number>>({ ex1: 3, ex2: 1, ex3: 0, ex4: 0, ex5: 0 });
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleKey | null>(null);
  const [restSec, setRestSec] = useState<number>(0);

  // Interactive Sleep state (minutes from midnight)
  const [sleepPlan, setSleepPlan] = useState<{ bed: number; wake: number }>(() => {
    try {
      const raw = localStorage.getItem(SLEEP_NIGHTS_KEY);
      if (raw) return JSON.parse(raw) as { bed: number; wake: number };
    } catch {
      // ignore
    }
    return { bed: 23 * 60 + 15, wake: 6 * 60 + 45 };
  });

  useEffect(() => {
    localStorage.setItem(SLEEP_NIGHTS_KEY, JSON.stringify(sleepPlan));
  }, [sleepPlan]);

  useEffect(() => {
    if (restSec <= 0) return;
    const t = window.setInterval(() => setRestSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [restSec]);

  const workouts = items.filter((i) => !i.deletedAt && i.status === 'active' && i.type === 'workout');
  const medicines = items.filter(
    (i) => !i.deletedAt && i.status === 'active' && i.type === 'medicine',
  );

  const waterPct = Math.min(100, Math.round((water.todayLiters / Math.max(0.5, water.dailyGoalL)) * 100));
  const stepsPct = Math.min(100, Math.round((fitness.todaySteps / Math.max(1, fitness.stepGoal)) * 100));
  const totalGymSets = DEFAULT_EXERCISES.reduce((s, e) => s + e.sets, 0);
  const doneGymSets = DEFAULT_EXERCISES.reduce((s, e) => s + Math.min(e.sets, doneSets[e.id] ?? 0), 0);
  const gymPct = Math.round((doneGymSets / Math.max(1, totalGymSets)) * 100);

  const sleepMinutes = ((sleepPlan.wake - sleepPlan.bed) + 1440) % 1440;
  const sleepHrs = sleepMinutes / 60;
  const sleepLabel = `${Math.floor(sleepMinutes / 60)}h ${sleepMinutes % 60}m`;
  const sleepGood = sleepHrs >= 7 && sleepHrs <= 9;
  const readinessPct = Math.round((waterPct + stepsPct + gymPct + (sleepGood ? 100 : 65)) / 4);

  const trainedMuscles = useMemo(() => {
    const map = new Map<MuscleKey, number>();
    for (const ex of DEFAULT_EXERCISES) {
      const n = doneSets[ex.id] ?? 0;
      if (n <= 0) continue;
      for (const m of ex.muscles) map.set(m, (map.get(m) ?? 0) + n);
    }
    return map;
  }, [doneSets]);

  const weeklyStepsData = useMemo(() => {
    const todayIdx = (new Date().getDay() + 6) % 7;
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const seed = [6420, 8950, 5210, 10420, 7820, 6100, 7400];
    return labels.map((day, idx) => ({
      day,
      steps: idx === todayIdx ? fitness.todaySteps : idx < todayIdx ? seed[idx] : 0,
      isToday: idx === todayIdx,
    }));
  }, [fitness.todaySteps]);

  const sleepWeekData = useMemo(
    () => [
      { night: 'Sat', hrs: 6.8 },
      { night: 'Sun', hrs: 7.9 },
      { night: 'Mon', hrs: 8.2 },
      { night: 'Tue', hrs: 6.1 },
      { night: 'Wed', hrs: 7.5 },
      { night: 'Thu', hrs: 7.0 },
      { night: 'Tonight', hrs: Number(sleepHrs.toFixed(1)) },
    ],
    [sleepHrs],
  );
  const avgSleep = (sleepWeekData.reduce((s, d) => s + d.hrs, 0) / sleepWeekData.length).toFixed(1);
  const goodNights = sleepWeekData.filter((d) => d.hrs >= 7).length;

  const runChartData = useMemo(
    () =>
      [...fitness.runs]
        .slice(0, 8)
        .reverse()
        .map((r, idx) => ({
          name: new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) || `Run ${idx + 1}`,
          km: r.distanceKm,
          pace: Number((r.durationMinutes / Math.max(0.1, r.distanceKm)).toFixed(2)),
          mins: r.durationMinutes,
        })),
    [fitness.runs],
  );

  const parsedDist = Number.parseFloat(distInput);
  const parsedTime = Number.parseFloat(timeInput);
  const parsedStepAdj = Number.parseInt(stepAdjustInput, 10);

  const handleLogRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedDist) || !Number.isFinite(parsedTime) || parsedDist <= 0 || parsedTime <= 0) {
      return;
    }
    onAddRun({
      date: new Date().toISOString(),
      distanceKm: parsedDist,
      durationMinutes: parsedTime,
      notes: runNote.trim() || undefined,
    });
    setRunNote('');
  };

  const handleToggleSet = (exId: string, setIndex: number) => {
    setDoneSets((prev) => {
      const current = prev[exId] ?? 0;
      const next = setIndex + 1 === current ? setIndex : setIndex + 1;
      if (next > current) setRestSec(60);
      return { ...prev, [exId]: next };
    });
  };

  // Exact position along quadratic path M 28 70 Q 130 34 220 62 T 384 52
  const tWalk = Math.max(0, Math.min(1, stepsPct / 100));
  const segT = tWalk <= 0.5 ? tWalk * 2 : (tWalk - 0.5) * 2;
  const walkerX =
    tWalk <= 0.5
      ? Math.round((1 - segT) ** 2 * 28 + 2 * (1 - segT) * segT * 130 + segT ** 2 * 220)
      : Math.round((1 - segT) ** 2 * 220 + 2 * (1 - segT) * segT * 310 + segT ** 2 * 384);
  const walkerY =
    tWalk <= 0.5
      ? Math.round((1 - segT) ** 2 * 70 + 2 * (1 - segT) * segT * 34 + segT ** 2 * 62)
      : Math.round((1 - segT) ** 2 * 62 + 2 * (1 - segT) * segT * 90 + segT ** 2 * 52);

  // Sleep arc calculations
  const sleepArcPct = Math.min(100, Math.round((sleepHrs / 10) * 100));
  const arcLen = Math.PI * 76;

  return (
    <div className="animate-page-in space-y-6 pb-8">
      <PageHeroBanner
        theme="fitness"
        eyebrow="Health & Fitness"
        title="Look after you, today"
        subtitle="4L bottle, interactive workout & muscle map, steps with correction controls, sleep, running & medicines."
        milestones={[
          { label: '4L Bottle', value: `${Math.round(water.todayLiters * 1000)}ml`, pct: waterPct },
          { label: 'Gym Sets', value: `${doneGymSets}/${totalGymSets}`, pct: gymPct },
          { label: 'Steps', value: `${(fitness.todaySteps / 1000).toFixed(1)}k`, pct: stepsPct },
          { label: 'Vitality', value: `${readinessPct}%`, pct: readinessPct },
        ]}
      />

      {/* ROW 1: Tall 4L Bottle Card (Left) + Interactive Gym & Muscle Heatmap Card (Right) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* TALL 4L Interactive Water Bottle Card */}
        <section className="dl-card flex min-h-[470px] flex-col items-center justify-between p-5 sm:p-6 lg:col-span-4">
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e3f1ff] text-[#1d8fe1]">
                <Droplets className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[23px] leading-none">Water</h2>
                <p className="mt-0.5 text-[11.5px] pk-text-muted tabular-nums">
                  {water.todayLiters.toFixed(2)} L of {water.dailyGoalL.toFixed(0)} L · {waterPct}%
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onResetWater}
              title="Reset water"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] px-3 text-[11px] font-semibold pk-text-secondary hover:text-[#1d8fe1]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Clickable Tall Animated 4L Bottle */}
          <button
            type="button"
            onClick={() => onAddWater(0.25)}
            title="Tap the bottle to add +250 ml"
            className="group relative my-2 flex h-[285px] w-[178px] items-center justify-center transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <svg viewBox="0 0 156 260" className="h-full w-full drop-shadow-sm">
              <defs>
                <clipPath id="tallBottleClip4L">
                  <rect x="26" y="48" width="96" height="196" rx="26" />
                </clipPath>
                <linearGradient id="waterFillGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60c5ff" />
                  <stop offset="100%" stopColor="#1d8fe1" />
                </linearGradient>
              </defs>
              {/* Cap & neck */}
              <rect x="52" y="8" width="44" height="24" rx="7" fill="#2563eb" />
              <rect x="57" y="30" width="34" height="20" rx="5" fill="#dbeafe" />
              {/* Bottle shell */}
              <rect
                x="26"
                y="48"
                width="96"
                height="196"
                rx="26"
                fill="#f4f8ff"
                stroke="#93c5fd"
                strokeWidth="3"
              />
              {/* Animated liquid + rising bubbles */}
              <g clipPath="url(#tallBottleClip4L)">
                <rect
                  x="22"
                  y={48 + (1 - waterPct / 100) * 196}
                  width="104"
                  height="205"
                  fill="url(#waterFillGrad)"
                  style={{ transition: 'y 520ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                {waterPct > 6 &&
                  [46, 68, 86, 102].map((bx, i) => (
                    <motion.circle
                      key={bx}
                      cx={bx}
                      r={2.5 + (i % 2) * 1.4}
                      fill="#ffffff"
                      opacity="0.5"
                      animate={{ cy: [240, 62 + (1 - waterPct / 100) * 182], opacity: [0.65, 0] }}
                      transition={{ duration: 2.8 + i * 0.65, repeat: Infinity, ease: 'easeOut', delay: i * 0.4 }}
                    />
                  ))}
              </g>
              {/* Etched markings */}
              {[
                { label: '4L', y: 58 },
                { label: '3L', y: 102 },
                { label: '2L', y: 146 },
                { label: '1L', y: 190 },
                { label: '500', y: 214 },
              ].map((m) => (
                <g key={m.label}>
                  <line x1="100" y1={m.y} x2="120" y2={m.y} stroke="#0e1530" strokeWidth="1.6" opacity="0.4" />
                  <text x="125" y={m.y + 3.5} fontSize="10" fontWeight="700" fill="#4a5272">
                    {m.label}
                  </text>
                </g>
              ))}
              {/* Gloss highlight */}
              <line x1="42" y1="68" x2="42" y2="220" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
            </svg>
            <span className="pointer-events-none absolute top-[54%] left-[47%] -translate-x-1/2 -translate-y-1/2 font-serif-display text-[28px] font-bold leading-none text-[#0e1530] drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)]">
              {Math.round(water.todayLiters * 1000)} ml
            </span>
          </button>

          {/* 8 Droplets (each = 500ml) + +/- 250ml controls */}
          <div className="w-full space-y-3">
            <div className="flex items-center justify-center gap-1.5">
              {Array.from({ length: 8 }, (_, idx) => {
                const filled = water.todayLiters >= (idx + 1) * 0.5;
                return (
                  <Droplets
                    key={idx}
                    className={`h-5 w-5 transition-colors ${
                      filled ? 'fill-[#1d8fe1] text-[#1d8fe1]' : 'fill-[#e4e9f5] text-[#e4e9f5] dark:fill-white/10 dark:text-white/10'
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-center text-[11px] pk-text-muted">Tap the bottle or buttons below</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onAddWater(0.25)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1d8fe1] text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1778bf]"
              >
                <Plus className="h-4 w-4" />
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onAddWater(-0.25)}
                aria-label="Subtract 250 ml"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:text-[#e5486a]"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Interactive Gym Workout + Body Muscle Map */}
        <section className="dl-card flex flex-col justify-between gap-4 p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffe8ee] text-[#e5486a]">
                <Dumbbell className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Gym</h2>
                <p className="mt-1 text-xs pk-text-muted">
                  Upper body + core · {doneGymSets} of {totalGymSets} sets done
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRestSec(restSec > 0 ? 0 : 60)}
              className={`relative inline-flex h-8 items-center gap-1.5 overflow-hidden rounded-full px-3 text-[11.5px] font-semibold transition-colors ${
                restSec > 0
                  ? 'bg-[#e5486a] text-white'
                  : 'bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:bg-[#e8ecff] hover:text-[#3451e8]'
              }`}
            >
              {restSec > 0 && (
                <motion.span
                  className="absolute inset-y-0 left-0 bg-white/25"
                  initial={{ width: '100%' }}
                  animate={{ width: `${(restSec / 60) * 100}%` }}
                  transition={{ duration: 0.4, ease: 'linear' }}
                />
              )}
              <Timer className={`relative z-10 h-3.5 w-3.5 ${restSec > 0 ? 'animate-pulse' : ''}`} />
              <span className="relative z-10 tabular-nums">
                {restSec > 0 ? `Rest: ${restSec}s` : '60s rest timer'}
              </span>
            </button>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-surface-2)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${gymPct}%` }}
              transition={{ type: 'spring', stiffness: 200, damping: 24 }}
              className="h-full rounded-full bg-gradient-to-r from-[#e5486a] to-[#ff7390]"
            />
          </div>

          <div className="grid flex-1 gap-4 md:grid-cols-12">
            {/* Exercise Checklist with Set Circles */}
            <div className="divide-y divide-[var(--dl-line)] md:col-span-8">
              {DEFAULT_EXERCISES.map((ex, idx) => {
                const completed = doneSets[ex.id] ?? 0;
                const allDone = completed >= ex.sets;
                return (
                  <div key={ex.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                        style={{ backgroundColor: `${ex.color}18`, color: ex.color }}
                      >
                        {allDone ? <Check className="h-4 w-4 stroke-[2.8]" /> : idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`truncate text-[13.5px] font-semibold ${allDone ? 'text-[var(--dl-ink-3)] line-through' : 'text-[var(--dl-ink)]'}`}>
                          {ex.name}
                        </p>
                        <p className="truncate text-[11px] pk-text-muted">{ex.detail}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {Array.from({ length: ex.sets }, (_, sIdx) => {
                        const on = sIdx < completed;
                        return (
                          <motion.button
                            key={sIdx}
                            type="button"
                            whileHover={{ scale: 1.12 }}
                            whileTap={{ scale: 0.86 }}
                            onClick={() => handleToggleSet(ex.id, sIdx)}
                            className="flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition-colors"
                            style={
                              on
                                ? { backgroundColor: ex.color, borderColor: ex.color, color: '#fff' }
                                : { borderColor: 'var(--dl-line)', color: 'var(--dl-ink-3)' }
                            }
                          >
                            {on ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : sIdx + 1}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive SVG Body Muscle Map */}
            <div className="flex flex-col items-center justify-between rounded-2xl bg-[var(--dl-surface-2)] p-3.5 md:col-span-4">
              <p className="dl-eyebrow">This week</p>
              <svg viewBox="0 0 120 190" className="my-1 h-[175px] w-full max-w-[130px]">
                {/* Head */}
                <circle cx="60" cy="20" r="13" fill="#ffffff" stroke="#cfd5e6" strokeWidth="2" />
                {/* Shoulders */}
                <ellipse
                  cx="33" cy="48" rx="9" ry="9"
                  fill={hoveredMuscle === 'shoulders' || (trainedMuscles.get('shoulders') ?? 0) > 0 ? '#f59e0b' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('shoulders')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                <ellipse
                  cx="87" cy="48" rx="9" ry="9"
                  fill={hoveredMuscle === 'shoulders' || (trainedMuscles.get('shoulders') ?? 0) > 0 ? '#f59e0b' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('shoulders')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                {/* Chest */}
                <rect
                  x="41" y="42" width="17" height="22" rx="7"
                  fill={hoveredMuscle === 'chest' || (trainedMuscles.get('chest') ?? 0) > 0 ? '#e5486a' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('chest')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                <rect
                  x="62" y="42" width="17" height="22" rx="7"
                  fill={hoveredMuscle === 'chest' || (trainedMuscles.get('chest') ?? 0) > 0 ? '#e5486a' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('chest')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                {/* Core */}
                <rect
                  x="45" y="68" width="30" height="36" rx="8"
                  fill={hoveredMuscle === 'core' || (trainedMuscles.get('core') ?? 0) > 0 ? '#0e9f6e' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('core')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                {/* Arms */}
                <rect
                  x="20" y="56" width="10" height="44" rx="5"
                  fill={hoveredMuscle === 'arms' || (trainedMuscles.get('arms') ?? 0) > 0 ? '#7c5cff' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('arms')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                <rect
                  x="90" y="56" width="10" height="44" rx="5"
                  fill={hoveredMuscle === 'arms' || (trainedMuscles.get('arms') ?? 0) > 0 ? '#7c5cff' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('arms')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                {/* Legs */}
                <rect
                  x="42" y="110" width="15" height="68" rx="7"
                  fill={hoveredMuscle === 'legs' || (trainedMuscles.get('legs') ?? 0) > 0 ? '#3451e8' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('legs')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
                <rect
                  x="63" y="110" width="15" height="68" rx="7"
                  fill={hoveredMuscle === 'legs' || (trainedMuscles.get('legs') ?? 0) > 0 ? '#3451e8' : '#dbe3f2'}
                  className="cursor-pointer transition-colors"
                  onMouseEnter={() => setHoveredMuscle('legs')}
                  onMouseLeave={() => setHoveredMuscle(null)}
                />
              </svg>
              <div className="flex flex-wrap justify-center gap-1">
                {(Object.keys(MUSCLE_META) as MuscleKey[]).map((m) => (
                  <span
                    key={m}
                    onMouseEnter={() => setHoveredMuscle(m)}
                    onMouseLeave={() => setHoveredMuscle(null)}
                    className="cursor-pointer rounded-full px-2 py-0.5 text-[9.5px] font-bold transition-transform hover:scale-105"
                    style={{ backgroundColor: MUSCLE_META[m].soft, color: MUSCLE_META[m].color }}
                  >
                    {MUSCLE_META[m].label}
                  </span>
                ))}
              </div>
              <p className="mt-1.5 text-center text-[10px] pk-text-muted">
                {hoveredMuscle
                  ? `${MUSCLE_META[hoveredMuscle].label}: ${trainedMuscles.get(hoveredMuscle) ?? 0} sets today`
                  : 'Hover a muscle to inspect'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ROW 2: Enhanced Steps Card (with Minus Input & Trail!) + Interactive Sleep Card */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Steps Card */}
        <section className="dl-card flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f6ec] text-[#0e9f6e]">
                <Footprints className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Steps</h2>
                <p className="mt-1 text-xs pk-text-muted tabular-nums">
                  {Math.max(0, fitness.stepGoal - fitness.todaySteps).toLocaleString('en-IN')} to your {fitness.stepGoal.toLocaleString('en-IN')} goal · ~{((fitness.todaySteps * 0.78) / 1000).toFixed(2)} km
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#e0f6ec] px-2.5 py-1 text-[11px] font-bold text-[#0e9f6e] tabular-nums">
              {stepsPct}%
            </span>
          </div>

          <p className="font-serif-display text-[44px] leading-none tabular-nums text-[var(--dl-ink)]">
            {fitness.todaySteps.toLocaleString('en-IN')}
            <span className="ml-2 font-sans text-sm font-medium pk-text-muted">
              / {fitness.stepGoal.toLocaleString('en-IN')} steps
            </span>
          </p>

          {/* Animated Walking Journey Trail */}
          <div className="overflow-hidden rounded-2xl bg-gradient-to-b from-[#d8f3ec] to-[#e9f8ee]">
            <svg viewBox="0 0 420 96" className="h-[92px] w-full">
              {/* Green hills */}
              <path d="M0 78 Q120 56 260 76 T420 68 L420 96 L0 96 Z" fill="#b7e4c7" opacity="0.8" />
              {/* Full dashed path */}
              <path d="M28 70 Q130 34 220 62 T384 52" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeDasharray="8 8" />
              {/* Completed green path */}
              <path
                d="M28 70 Q130 34 220 62 T384 52"
                fill="none"
                stroke="#0e9f6e"
                strokeWidth="4"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${stepsPct} 100`}
              />
              {/* Start cabin */}
              <rect x="64" y="42" width="16" height="14" rx="2" fill="#fff" />
              <polygon points="60,43 72,32 84,43" fill="#e5486a" />
              {/* Lighthouse landmark */}
              <polygon points="318,62 323,28 329,28 334,62" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
              <rect x="322" y="34" width="8" height="6" fill="#e5486a" />
              {/* Anchored waving goal flag */}
              <g transform="translate(386, 54)">
                <line x1="0" y1="0" x2="0" y2="-28" stroke="#0e1530" strokeWidth="2" strokeLinecap="round" />
                <motion.polygon
                  points="0,-28 18,-22 0,-16"
                  fill="#ffc53d"
                  animate={{ scaleX: [1, 0.84, 1] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
                />
              </g>
              {/* Animated walker firmly on the trail */}
              <g transform={`translate(${walkerX}, ${walkerY})`}>
                <motion.g animate={{ y: [0, -3.5, 0] }} transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}>
                  <ellipse cx="0" cy="1" rx="5" ry="1.8" fill="#0e1530" opacity="0.2" />
                  <circle cx="0" cy="-14.5" r="4.2" fill="#3451e8" />
                  <rect x="-3.2" y="-10" width="6.4" height="9.5" rx="2.2" fill="#0e9f6e" />
                </motion.g>
              </g>
            </svg>
          </div>

          {/* Weekly Steps Recharts Bar Chart */}
          <div className="h-[130px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyStepsData} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="100%" stopColor="#0e9f6e" />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 10.5, fontWeight: 600 }} />
                <YAxis hide />
                <ReferenceLine y={fitness.stepGoal} stroke="#0e9f6e" strokeDasharray="4 4" opacity={0.55} />
                <Tooltip
                  cursor={{ fill: 'rgba(14, 159, 110, 0.06)', radius: 8 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof weeklyStepsData)[number];
                    return (
                      <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-1.5 text-xs shadow-lg">
                        <p className="font-bold text-[#0e1530]">{row.day}</p>
                        <p className="font-semibold text-[#0e9f6e]">{row.steps.toLocaleString('en-IN')} steps</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="steps" radius={[8, 8, 4, 4]} maxBarSize={34}>
                  {weeklyStepsData.map((d) => (
                    <Cell key={d.day} fill={d.isToday ? '#0e9f6e' : 'url(#stepsGrad)'} opacity={d.isToday ? 1 : 0.65} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Step Controls including custom random number input with + Add, − Minus & Set! */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dl-line)] pt-3">
            <button
              type="button"
              onClick={() => onAddSteps(500)}
              className="h-9 rounded-full bg-[var(--dl-surface-2)] px-3 text-xs font-semibold text-[var(--dl-ink)] transition-colors hover:bg-[#e0f6ec] hover:text-[#0e9f6e]"
            >
              +500
            </button>
            <button
              type="button"
              onClick={() => onAddSteps(1000)}
              className="h-9 rounded-full bg-[#0e9f6e] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0b855c]"
            >
              +1,000
            </button>
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <input
                type="number"
                min="1"
                value={stepAdjustInput}
                onChange={(e) => setStepAdjustInput(e.target.value)}
                aria-label="Custom step amount"
                placeholder="Any #"
                className="h-9 w-20 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]"
              />
              <button
                type="button"
                onClick={() => {
                  if (Number.isFinite(parsedStepAdj) && parsedStepAdj > 0) {
                    onAddSteps(parsedStepAdj);
                  }
                }}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[#e0f6ec] px-3 text-xs font-semibold text-[#0e9f6e] transition-transform hover:scale-105 hover:bg-[#c8f0dd] active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  if (Number.isFinite(parsedStepAdj) && parsedStepAdj > 0) {
                    onAddSteps(-parsedStepAdj);
                  }
                }}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[#ffe8ee] px-3 text-xs font-semibold text-[#e5486a] transition-transform hover:scale-105 hover:bg-[#ffd4df] active:scale-95"
              >
                <Minus className="h-3.5 w-3.5" />
                Minus
              </button>
              <button
                type="button"
                onClick={() => {
                  if (Number.isFinite(parsedStepAdj) && parsedStepAdj >= 0) {
                    onSetSteps(parsedStepAdj);
                  }
                }}
                className="h-9 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] px-3 text-xs font-semibold text-[var(--dl-ink)] transition-colors hover:bg-[#e8ecff]"
              >
                Set
              </button>
            </div>
          </div>
        </section>

        {/* Interactive Sleep Card with Arc Gauge + Starry 7-Night Graph */}
        <section className="dl-card flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
              <Moon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">Sleep</h2>
              <p className="mt-1 text-xs pk-text-muted">Adjust bedtime &amp; wake-up to tune tonight&apos;s plan</p>
            </div>
          </div>

          {/* Semi-circular Sleep Arc Gauge */}
          <div className="flex flex-col items-center">
            <div className="relative h-[126px] w-[220px]">
              <svg viewBox="0 0 200 112" className="h-full w-full">
                <defs>
                  <linearGradient id="sleepArcGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7c5cff" />
                    <stop offset="55%" stopColor="#e0559b" />
                    <stop offset="100%" stopColor="#ffc53d" />
                  </linearGradient>
                </defs>
                <path
                  d="M24 98 A76 76 0 0 1 176 98"
                  fill="none"
                  stroke="var(--dl-surface-2)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M24 98 A76 76 0 0 1 176 98"
                  fill="none"
                  stroke="url(#sleepArcGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  initial={{ strokeDashoffset: arcLen }}
                  animate={{ strokeDashoffset: arcLen * (1 - sleepArcPct / 100) }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
              </svg>
              <div className="absolute inset-x-0 bottom-3 text-center">
                <p className="font-serif-display text-[36px] leading-none tabular-nums text-[var(--dl-ink)]">
                  {sleepLabel}
                </p>
                <p className="mt-1 text-[11px] font-medium pk-text-muted tabular-nums">
                  {fmtMinutes(sleepPlan.bed)} → {fmtMinutes(sleepPlan.wake)}
                </p>
              </div>
            </div>

            <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-full bg-[#efeaff] px-2.5 py-1 text-[11px] font-semibold text-[#7c5cff]">
                <Moon className="h-3 w-3" />
                <button type="button" onClick={() => setSleepPlan((s) => ({ ...s, bed: s.bed - 15 }))} className="px-0.5 hover:opacity-70">−</button>
                <span>Bed {fmtMinutes(sleepPlan.bed)}</span>
                <button type="button" onClick={() => setSleepPlan((s) => ({ ...s, bed: s.bed + 15 }))} className="px-0.5 hover:opacity-70">+</button>
              </div>
              <div className="inline-flex items-center gap-1 rounded-full bg-[#fff3d1] px-2.5 py-1 text-[11px] font-semibold text-[#b87600]">
                <Sun className="h-3 w-3" />
                <button type="button" onClick={() => setSleepPlan((s) => ({ ...s, wake: s.wake - 15 }))} className="px-0.5 hover:opacity-70">−</button>
                <span>Wake {fmtMinutes(sleepPlan.wake)}</span>
                <button type="button" onClick={() => setSleepPlan((s) => ({ ...s, wake: s.wake + 15 }))} className="px-0.5 hover:opacity-70">+</button>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${sleepGood ? 'bg-[#e0f6ec] text-[#0e9f6e]' : 'bg-[#ffe8ee] text-[#e5486a]'}`}>
                {sleepGood ? 'On target' : sleepHrs < 7 ? 'Short sleep' : 'Extra rest'}
              </span>
            </div>
          </div>

          {/* Deep-Navy Starry 7-Night Recharts Area Graph with twinkling stars */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0e1530] to-[#1b254a] p-4 text-white">
            {/* Twinkling stars background */}
            <svg viewBox="0 0 360 170" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              {[[28, 28], [78, 52], [134, 22], [188, 60], [238, 30], [292, 46], [332, 24], [52, 110], [312, 102]].map(([cx, cy], i) => (
                <motion.circle
                  key={cx}
                  cx={cx}
                  cy={cy}
                  r={i % 2 === 0 ? 1.5 : 1.1}
                  fill="#ffffff"
                  animate={{ opacity: [0.15, 0.9, 0.15] }}
                  transition={{ duration: 2.2 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
            </svg>
            <div className="relative z-10 mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-white/80">Last 7 nights</span>
              <span className="font-semibold text-white/90 tabular-nums">
                avg {avgSleep}h · {goodNights} good
              </span>
            </div>
            <div className="h-[135px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sleepWeekData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="nightSleepFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#0e1530" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="night" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.65)', fontSize: 10 }} />
                  <YAxis domain={[5, 9.5]} hide />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload as { night: string; hrs: number };
                      return (
                        <div className="rounded-xl bg-white/95 px-2.5 py-1.5 text-xs text-[#0e1530] shadow-lg">
                          <span className="font-bold">{d.night}:</span> {d.hrs}h
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="hrs"
                    stroke="#c4b5fd"
                    strokeWidth={2}
                    fill="url(#nightSleepFill)"
                    dot={{ r: 4.5, fill: '#fde047', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 6.5, fill: '#fde047', stroke: '#7c5cff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      {/* ROW 3: Running Log & Pace Graph + Form */}
      <section className="pk-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
            <h2 className="font-serif-display text-[22px] leading-none">Running Log &amp; Pace</h2>
          </div>
          <span className="pk-subtle px-3 py-1 text-xs font-semibold tabular-nums">
            {formatPace(parsedDist, parsedTime)} · {formatSpeedKmh(parsedDist, parsedTime)}
          </span>
        </div>

        {runChartData.length > 0 && (
          <div className="h-[150px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={runChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="runKmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c5cff" />
                    <stop offset="100%" stopColor="#3451e8" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e4e7f1" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 10.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(52, 81, 232, 0.06)', radius: 8 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const r = payload[0].payload as (typeof runChartData)[number];
                    return (
                      <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-2 text-xs shadow-lg">
                        <p className="font-bold text-[#0e1530]">{r.name}</p>
                        <p className="font-semibold text-[#3451e8]">{r.km} km in {r.mins} min</p>
                        <p className="font-semibold text-[#7c5cff]">{r.pace} min/km pace</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="km" fill="url(#runKmGrad)" radius={[8, 8, 4, 4]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <form onSubmit={handleLogRun} className="grid gap-2.5 sm:grid-cols-4">
          <label className="text-xs font-medium pk-text-muted">
            Distance (km)
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={distInput}
              onChange={(e) => setDistInput(e.target.value)}
              className="mt-1 h-10 w-full rounded-[10px] border px-3 text-sm tabular-nums outline-none"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
            />
          </label>
          <label className="text-xs font-medium pk-text-muted">
            Time (min)
            <input
              type="number"
              step="0.5"
              min="1"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              className="mt-1 h-10 w-full rounded-[10px] border px-3 text-sm tabular-nums outline-none"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
            />
          </label>
          <label className="text-xs font-medium pk-text-muted">
            Note
            <input
              type="text"
              placeholder="Easy / Tempo"
              value={runNote}
              onChange={(e) => setRunNote(e.target.value)}
              className="mt-1 h-10 w-full rounded-[10px] border px-3 text-sm outline-none"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#3451e8] text-xs font-semibold text-white hover:bg-[#2238c2]"
            >
              <Plus className="h-4 w-4" />
              Log run
            </button>
          </div>
        </form>

        {fitness.runs.length > 0 && (
          <div className="divide-y divide-[var(--dl-line)]">
            {fitness.runs.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-semibold text-[var(--dl-ink)]">
                    {r.distanceKm} km · {r.durationMinutes} min ({formatPace(r.distanceKm, r.durationMinutes)})
                  </p>
                  <p className="pk-text-muted">{r.notes || new Date(r.date).toLocaleDateString('en-IN')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteRun(r.id)}
                  className="rounded-lg p-1.5 pk-text-muted hover:text-[#e5486a]"
                  aria-label="Delete run"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ROW 4: Scheduled Workouts & Medicines */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display flex items-center gap-2 text-xl">
              <Dumbbell className="h-4 w-4 text-[#0e9f6e]" />
              Scheduled Workouts
            </h2>
            <button
              type="button"
              onClick={() => onQuickAdd('workout')}
              className="rounded-full bg-[var(--dl-surface-2)] px-3 py-1 text-xs font-semibold text-[var(--dl-ink)] hover:bg-[#e0f6ec] hover:text-[#0e9f6e]"
            >
              + Workout
            </button>
          </div>
          {workouts.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">No workouts scheduled yet.</div>
          ) : (
            <div className="space-y-2.5">
              {workouts.map((w) => (
                <ItemCard key={w.id} item={w} compact onDone={onDone} onSnooze={onSnooze} onDelete={onDelete} />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display flex items-center gap-2 text-xl">
              <Pill className="h-4 w-4 text-[#e5486a]" />
              Medicines
            </h2>
            <button
              type="button"
              onClick={() => onQuickAdd('medicine')}
              className="rounded-full bg-[var(--dl-surface-2)] px-3 py-1 text-xs font-semibold text-[var(--dl-ink)] hover:bg-[#ffe8ee] hover:text-[#e5486a]"
            >
              + Medicine
            </button>
          </div>
          {medicines.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">No medicines added yet.</div>
          ) : (
            <div className="space-y-2.5">
              {medicines.map((m) => (
                <ItemCard key={m.id} item={m} compact onDone={onDone} onSnooze={onSnooze} onDelete={onDelete} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
