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
import { PageHeader } from '../components/PageHeader';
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
  const bottlesDone = (water.todayLiters / water.bottleSizeL).toFixed(1).replace(/\.0$/, '');
  const bottlesGoal = (water.dailyGoalL / water.bottleSizeL).toFixed(0);
  const stepsPct = Math.min(
    100,
    Math.round((fitness.todaySteps / Math.max(1, fitness.stepGoal)) * 100),
  );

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
      <PageHeader
        eyebrow="Fitness & Health"
        title="Routine, Bottles & Runs"
        subtitle="1L bottle hydration, walking steps, running pace, workouts & medicines."
      />

      {/* Top Hero Row: 1L Bottle Hydration + Walking Steps */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* 1L Bottle Hydration */}
        <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-purple-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-xl shadow-purple-900/25">
          <div className="pk-hero-grid pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative z-10 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-purple-100">
                  <Droplets className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    1L Bottle Hydration
                  </span>
                </div>
                <p className="mt-2 font-display text-4xl font-extrabold">
                  {water.todayLiters.toFixed(1)}{' '}
                  <span className="text-xl font-semibold text-purple-100">
                    / {water.dailyGoalL.toFixed(1)} L
                  </span>
                </p>
                <p className="mt-1 text-xs text-purple-100/90">
                  {bottlesDone} of {bottlesGoal} bottles (1L each) · {waterPct}% complete
                </p>
              </div>
              <button
                type="button"
                onClick={onResetWater}
                aria-label="Reset water"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur hover:bg-white/25"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAddWater(1)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white px-4 text-xs font-bold text-purple-700 shadow-sm hover:bg-purple-50"
              >
                <Plus className="h-4 w-4" />
                +1 Bottle (1L)
              </button>
              <button
                type="button"
                onClick={() => onAddWater(0.5)}
                className="inline-flex h-11 items-center justify-center rounded-2xl bg-white/20 px-4 text-xs font-bold text-white backdrop-blur hover:bg-white/30"
              >
                +0.5L
              </button>
              <button
                type="button"
                onClick={() => onAddWater(-0.5)}
                aria-label="Subtract 0.5L"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur hover:bg-white/25"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Walking Steps Card */}
        <section className="pk-card flex flex-col justify-between gap-4 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                <Footprints className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Walking Steps</span>
              </div>
              <p className="mt-2 font-display text-4xl font-extrabold">
                {fitness.todaySteps.toLocaleString('en-IN')}{' '}
                <span className="text-lg font-semibold pk-text-muted">
                  / {fitness.stepGoal.toLocaleString('en-IN')}
                </span>
              </p>
              <p className="mt-1 text-xs pk-text-muted">
                ~{((fitness.todaySteps * 0.78) / 1000).toFixed(2)} km walked today · {stepsPct}%
              </p>
            </div>
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/70 dark:text-purple-300">
              {stepsPct}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-purple-100 dark:bg-purple-950/70">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500 transition-all duration-300"
              style={{ width: `${stepsPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onAddSteps(500)}
              className="pk-subtle h-10 px-3.5 text-xs font-bold text-purple-700 dark:text-purple-300"
            >
              +500
            </button>
            <button
              type="button"
              onClick={() => onAddSteps(1000)}
              className="h-10 rounded-xl bg-purple-600 px-3.5 text-xs font-bold text-white hover:bg-purple-700"
            >
              +1,000
            </button>
            <form onSubmit={handleSetCustomSteps} className="ml-auto flex flex-1 gap-1.5 min-w-[140px]">
              <input
                type="number"
                min="0"
                placeholder="Set total..."
                value={stepInput}
                onChange={(e) => setStepInput(e.target.value)}
                className="h-10 w-full rounded-xl border border-purple-200/70 bg-white/60 px-3 text-xs outline-none focus:border-purple-500 dark:border-purple-800/60 dark:bg-slate-900/60"
              />
              <button
                type="submit"
                className="pk-subtle h-10 px-3 text-xs font-semibold"
              >
                Set
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Running Tracker (Distance, Time, Auto Pace) */}
      <section className="pk-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-950/60 dark:text-fuchsia-300">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Running Log &amp; Pace</h2>
              <p className="text-xs pk-text-muted">Auto-calculates min/km pace and km/h speed.</p>
            </div>
          </div>
          <div className="rounded-xl bg-purple-100/80 px-3 py-1.5 text-xs font-bold text-purple-800 dark:bg-purple-950/60 dark:text-purple-200">
            Live Pace: {formatPace(parsedDist, parsedTime)} · {formatSpeedKmh(parsedDist, parsedTime)}
          </div>
        </div>

        <form onSubmit={handleLogRun} className="grid gap-2.5 sm:grid-cols-4">
          <label className="text-xs font-semibold pk-text-secondary">
            Distance (km)
            <input
              type="number"
              step="0.1"
              min="0.1"
              value={distInput}
              onChange={(e) => setDistInput(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm dark:border-purple-800/60 dark:bg-slate-900/60"
            />
          </label>
          <label className="text-xs font-semibold pk-text-secondary">
            Time (minutes)
            <input
              type="number"
              step="0.5"
              min="1"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm dark:border-purple-800/60 dark:bg-slate-900/60"
            />
          </label>
          <label className="text-xs font-semibold pk-text-secondary">
            Note (optional)
            <input
              type="text"
              placeholder="Tempo / Easy / Park"
              value={runNote}
              onChange={(e) => setRunNote(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm dark:border-purple-800/60 dark:bg-slate-900/60"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="h-11 w-full rounded-xl bg-purple-600 text-xs font-bold text-white shadow-md shadow-purple-600/20 hover:bg-purple-700"
            >
              Log Run
            </button>
          </div>
        </form>

        {fitness.runs.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {fitness.runs.map((run) => (
              <div
                key={run.id}
                className="flex items-center justify-between rounded-2xl border border-purple-200/60 bg-white/50 p-3.5 dark:border-purple-800/50 dark:bg-purple-950/25"
              >
                <div>
                  <p className="font-display text-sm font-extrabold">
                    {run.distanceKm.toFixed(1)} km{' '}
                    <span className="font-semibold pk-text-muted">· {run.durationMinutes} min</span>
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-purple-600 dark:text-purple-300">
                    {formatPace(run.distanceKm, run.durationMinutes)} ·{' '}
                    {formatSpeedKmh(run.distanceKm, run.durationMinutes)}
                  </p>
                  <p className="mt-0.5 text-[11px] pk-text-muted">
                    {new Date(run.date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                    {run.notes ? ` · ${run.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteRun(run.id)}
                  aria-label="Delete run"
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Workouts & Medicines */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-base font-bold">Workouts ({workouts.length})</h2>
            </div>
            <button
              type="button"
              onClick={() => onQuickAdd('workout')}
              className="inline-flex h-9 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          {workouts.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">
              No workouts scheduled yet.
            </div>
          ) : (
            <div className="space-y-2.5">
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

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Pill className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <h2 className="font-display text-base font-bold">Medicines ({medicines.length})</h2>
            </div>
            <button
              type="button"
              onClick={() => onQuickAdd('medicine')}
              className="inline-flex h-9 items-center gap-1 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          {medicines.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">
              No medicines added yet. Keep your standard iPhone Clock alarm for critical doses.
            </div>
          ) : (
            <div className="space-y-2.5">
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
