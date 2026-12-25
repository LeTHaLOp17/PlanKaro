import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Minus,
  Pill,
  Plus,
  RotateCcw,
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
  const [stepInput, setStepInput] = useState('');

  const workouts = items.filter((i) => !i.deletedAt && i.status === 'active' && i.type === 'workout');
  const medicines = items.filter(
    (i) => !i.deletedAt && i.status === 'active' && i.type === 'medicine',
  );

  const waterPct = Math.min(100, Math.round((water.todayLiters / Math.max(0.5, water.dailyGoalL)) * 100));
  const stepsPct = Math.min(100, Math.round((fitness.todaySteps / Math.max(1, fitness.stepGoal)) * 100));
  const readinessPct = Math.round(waterPct * 0.45 + stepsPct * 0.45 + Math.min(100, fitness.runs.length * 35) * 0.1);

  const weeklyHealthData = useMemo(() => {
    const todayIdx = (new Date().getDay() + 6) % 7;
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const baseSteps = [6820, 9140, 7420, 10280, 8640, 5910, 7950];
    const baseWater = [2.75, 3.5, 3.0, 4.0, 3.25, 2.5, 3.0];
    return labels.map((day, idx) => ({
      day,
      steps: idx === todayIdx ? fitness.todaySteps : idx < todayIdx ? baseSteps[idx] : 0,
      water: idx === todayIdx ? Number(water.todayLiters.toFixed(2)) : idx < todayIdx ? baseWater[idx] : 0,
      isToday: idx === todayIdx,
    }));
  }, [fitness.todaySteps, water.todayLiters]);

  const runChartData = useMemo(() => {
    return [...fitness.runs]
      .slice(0, 8)
      .reverse()
      .map((r, idx) => ({
        name: new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) || `Run ${idx + 1}`,
        km: r.distanceKm,
        pace: Number((r.durationMinutes / Math.max(0.1, r.distanceKm)).toFixed(2)),
        mins: r.durationMinutes,
      }));
  }, [fitness.runs]);

  const parsedDist = Number.parseFloat(distInput);
  const parsedTime = Number.parseFloat(timeInput);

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

  const handleSetCustomSteps = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseInt(stepInput, 10);
    if (!Number.isNaN(val) && val >= 0) {
      onSetSteps(val);
      setStepInput('');
    }
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="fitness"
        eyebrow="Health & Fitness"
        title="Routine & Training"
        subtitle="1L bottles, walking steps, running pace, workouts, and medicines — all in one rhythm."
        milestones={[
          { label: '4L Bottle', value: `${Math.round(water.todayLiters * 1000)}ml`, pct: waterPct },
          { label: 'Steps', value: `${(fitness.todaySteps / 1000).toFixed(1)}k`, pct: stepsPct },
          { label: 'Runs logged', value: `${fitness.runs.length}`, pct: Math.min(100, fitness.runs.length * 33) },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Interactive Animated 4L Bottle Card with proper markings & +250ml only */}
        <section className="dl-card dl-kpi-sky flex flex-col items-center gap-4 p-5 sm:flex-row sm:gap-5">
          {/* Animated SVG 4L Water Bottle with etched liter markings */}
          <div className="relative h-44 w-28 shrink-0">
            <svg viewBox="0 0 116 190" className="h-full w-full drop-shadow-sm">
              <defs>
                <clipPath id="bottleClip4L">
                  <rect x="20" y="36" width="68" height="140" rx="18" />
                </clipPath>
              </defs>
              {/* Cap & neck */}
              <rect x="38" y="6" width="32" height="18" rx="6" fill="#1d8fe1" />
              <rect x="42" y="22" width="24" height="14" rx="4" fill="#bae6fd" />
              {/* Bottle body */}
              <rect
                x="20"
                y="36"
                width="68"
                height="140"
                rx="18"
                fill="rgba(255,255,255,0.8)"
                stroke="#1d8fe1"
                strokeWidth="3"
              />
              {/* Animated liquid level (0 -> 4L) with rising bubbles */}
              <g clipPath="url(#bottleClip4L)">
                <rect
                  x="18"
                  y={36 + (1 - waterPct / 100) * 140}
                  width="72"
                  height="145"
                  fill="#38bdf8"
                  style={{ transition: 'y 480ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                <rect
                  x="18"
                  y={36 + (1 - waterPct / 100) * 140 + 7}
                  width="72"
                  height="145"
                  fill="#1d8fe1"
                  opacity="0.32"
                  style={{ transition: 'y 580ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                {waterPct > 8 &&
                  [36, 54, 68].map((bx, i) => (
                    <motion.circle
                      key={bx}
                      cx={bx}
                      r={2.5 + (i % 2)}
                      fill="#ffffff"
                      opacity="0.55"
                      animate={{ cy: [172, 48 + (1 - waterPct / 100) * 130], opacity: [0.65, 0] }}
                      transition={{ duration: 2.6 + i * 0.7, repeat: Infinity, ease: 'easeOut', delay: i * 0.5 }}
                    />
                  ))}
              </g>
              {/* Proper etched liter markings: 4L, 3L, 2L, 1L, 0.5L */}
              {[
                { label: '4L', y: 42 },
                { label: '3L', y: 74 },
                { label: '2L', y: 106 },
                { label: '1L', y: 138 },
                { label: '500', y: 156 },
              ].map((m) => (
                <g key={m.label}>
                  <line x1="72" y1={m.y} x2="88" y2={m.y} stroke="#0e1530" strokeWidth="1.4" opacity="0.45" />
                  <text x="92" y={m.y + 3} fontSize="8.5" fontWeight="700" fill="#0e1530" opacity="0.65">
                    {m.label}
                  </text>
                </g>
              ))}
              {/* Specular reflection */}
              <line x1="31" y1="52" x2="31" y2="156" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            </svg>
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="dl-eyebrow flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-[#1d8fe1]" />
                  4L Water Bottle
                </p>
                <p className="mt-1 font-serif-display text-4xl leading-none tabular-nums">
                  {Math.round(water.todayLiters * 1000)}
                  <span className="ml-1 font-sans text-sm pk-text-muted">ml / 4000 ml</span>
                </p>
                <p className="mt-1 text-xs pk-text-muted tabular-nums">
                  {water.todayLiters.toFixed(2)} L of {water.dailyGoalL.toFixed(0)} L · {waterPct}%
                </p>
              </div>
              <button
                type="button"
                onClick={onResetWater}
                aria-label="Reset water"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 pk-text-muted hover:text-[#1d8fe1]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAddWater(0.25)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1d8fe1] px-4 text-xs font-semibold text-white shadow-sm hover:bg-[#1778bf]"
              >
                <Plus className="h-4 w-4" />
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onAddWater(-0.25)}
                aria-label="Subtract 250 ml"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/75 text-[#4a5272]"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Walking Steps Card */}
        <section className="pk-card space-y-4 p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider pk-text-muted">
                <Footprints className="h-3.5 w-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
                Walking Steps
              </p>
              <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
                {fitness.todaySteps.toLocaleString('en-IN')}
                <span className="ml-1.5 text-lg font-normal pk-text-muted">
                  / {fitness.stepGoal.toLocaleString('en-IN')}
                </span>
              </p>
              <p className="mt-1 text-xs pk-text-muted tabular-nums">
                ~{((fitness.todaySteps * 0.78) / 1000).toFixed(2)} km walked today
              </p>
            </div>
            <span className="text-xs font-semibold text-[#007AFF] tabular-nums dark:text-[#0A84FF]">
              {stepsPct}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#C89F87] transition-all duration-300"
              style={{ width: `${stepsPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onAddSteps(500)}
              className="pk-subtle h-10 px-3.5 text-xs font-semibold"
            >
              +500
            </button>
            <button
              type="button"
              onClick={() => onAddSteps(1000)}
              className="h-10 rounded-[10px] bg-black px-3.5 text-xs font-semibold text-white dark:bg-white dark:text-black"
            >
              +1,000
            </button>
            <form onSubmit={handleSetCustomSteps} className="ml-auto flex min-w-[140px] flex-1 gap-1.5">
              <input
                type="number"
                min="0"
                placeholder="Set total"
                value={stepInput}
                onChange={(e) => setStepInput(e.target.value)}
                className="h-10 w-full rounded-[10px] border px-3 text-xs outline-none"
                style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
              />
              <button type="submit" className="pk-subtle h-10 px-3 text-xs font-semibold">
                Set
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Live Health Visualizers: Readiness Ring + Weekly Steps & Hydration Composed Chart */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="dl-card flex flex-col items-center justify-between gap-4 p-5 sm:flex-row lg:col-span-4">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
              <defs>
                <linearGradient id="healthRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0e9f6e" />
                  <stop offset="100%" stopColor="#1d8fe1" />
                </linearGradient>
              </defs>
              <circle cx="60" cy="60" r="48" fill="none" stroke="var(--dl-surface-2)" strokeWidth="12" />
              <motion.circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="url(#healthRingGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 48}
                initial={{ strokeDashoffset: 2 * Math.PI * 48 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 48 * (1 - readinessPct / 100) }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <span className="font-serif-display text-3xl leading-none tabular-nums text-[var(--dl-ink)]">
                {readinessPct}%
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--dl-ink-3)]">
                Vitality
              </span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-2.5">
            <div className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-[#0e9f6e]" />
              <h2 className="font-serif-display text-[22px] leading-none">Daily readiness</h2>
            </div>
            {[
              { label: 'Hydration', pct: waterPct, color: '#1d8fe1' },
              { label: 'Steps', pct: stepsPct, color: '#0e9f6e' },
              { label: 'Runs', pct: Math.min(100, fitness.runs.length * 35), color: '#7c5cff' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-[var(--dl-ink-2)]">
                  <span>{row.label}</span>
                  <span className="tabular-nums">{row.pct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-surface-2)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${row.pct}%` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dl-card p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-[23px] leading-none">Weekly Steps &amp; Hydration</h2>
              <p className="mt-1 text-xs pk-text-muted">Bars: steps · Line: water intake (L)</p>
            </div>
            <span className="rounded-full bg-[#e0f6ec] px-2.5 py-1 text-[11px] font-semibold text-[#0e9f6e]">
              Goal: {(fitness.stepGoal / 1000).toFixed(0)}k steps
            </span>
          </div>

          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weeklyHealthData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="stepBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#0e9f6e" />
                  </linearGradient>
                  <linearGradient id="waterAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1d8fe1" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#1d8fe1" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e4e7f1" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 11, fontWeight: 600 }} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 4.5]} hide />
                <ReferenceLine yAxisId="left" y={fitness.stepGoal} stroke="#0e9f6e" strokeDasharray="4 4" opacity={0.5} />
                <Tooltip
                  cursor={{ fill: 'rgba(14, 159, 110, 0.06)', radius: 8 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof weeklyHealthData)[number];
                    return (
                      <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md">
                        <p className="font-bold text-[#0e1530]">{row.day} {row.isToday ? '· Today' : ''}</p>
                        <p className="mt-0.5 font-semibold text-[#0e9f6e]">{row.steps.toLocaleString('en-IN')} steps</p>
                        <p className="font-semibold text-[#1d8fe1]">{row.water.toFixed(2)} L water</p>
                      </div>
                    );
                  }}
                />
                <Bar yAxisId="left" dataKey="steps" radius={[8, 8, 4, 4]} maxBarSize={32}>
                  {weeklyHealthData.map((d) => (
                    <Cell key={d.day} fill={d.isToday ? '#3451e8' : 'url(#stepBarGrad)'} />
                  ))}
                </Bar>
                <Area yAxisId="right" type="monotone" dataKey="water" stroke="none" fill="url(#waterAreaGrad)" />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="water"
                  stroke="#1d8fe1"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#fff', stroke: '#1d8fe1', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Running Log */}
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
              className="h-10 w-full rounded-[10px] bg-[#007AFF] text-xs font-semibold text-white hover:bg-[#0066D6] dark:bg-[#0A84FF]"
            >
              Log Run
            </button>
          </div>
        </form>

        {fitness.runs.length > 0 && (
          <div className="divide-y rounded-[12px] border" style={{ borderColor: 'var(--border-default)' }}>
            {fitness.runs.map((run) => (
              <div key={run.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-semibold tabular-nums">
                    {run.distanceKm.toFixed(1)} km · {run.durationMinutes} min
                  </p>
                  <p className="text-xs pk-text-muted tabular-nums">
                    {formatPace(run.distanceKm, run.durationMinutes)} ·{' '}
                    {formatSpeedKmh(run.distanceKm, run.durationMinutes)}
                    {run.notes ? ` · ${run.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteRun(run.id)}
                  aria-label="Delete run"
                  className="rounded-lg p-1.5 text-[#8E8E93] hover:text-[#FF3B30]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] pk-text-muted">
              <Dumbbell className="h-3.5 w-3.5" />
              Workouts · {workouts.length}
            </h2>
            <button
              type="button"
              onClick={() => onQuickAdd('workout')}
              className="text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF]"
            >
              + Add
            </button>
          </div>
          {workouts.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">No workouts scheduled.</div>
          ) : (
            <div className="space-y-2">
              {workouts.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isOverdue={new Date(item.dueAt).getTime() < Date.now()}
                  onDone={onDone}
                  onSnooze={onSnooze}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] pk-text-muted">
              <Pill className="h-3.5 w-3.5" />
              Medicines · {medicines.length}
            </h2>
            <button
              type="button"
              onClick={() => onQuickAdd('medicine')}
              className="text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF]"
            >
              + Add
            </button>
          </div>
          {medicines.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">
              No medicines added yet. Keep your iPhone Clock alarm for critical doses.
            </div>
          ) : (
            <div className="space-y-2">
              {medicines.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isOverdue={new Date(item.dueAt).getTime() < Date.now()}
                  onDone={onDone}
                  onSnooze={onSnooze}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
