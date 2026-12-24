import { useState } from 'react';
import {
  Activity,
  Droplets,
  Dumbbell,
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
              {/* Animated liquid level (0 -> 4L) */}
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

      {/* Running Log */}
      <section className="pk-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
            <h2 className="text-base font-semibold">Running Log &amp; Pace</h2>
          </div>
          <span className="pk-subtle px-3 py-1 text-xs font-semibold tabular-nums">
            {formatPace(parsedDist, parsedTime)} · {formatSpeedKmh(parsedDist, parsedTime)}
          </span>
        </div>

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
