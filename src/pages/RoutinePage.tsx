import { Droplets, Dumbbell, Minus, Pill, Plus, RotateCcw } from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { PageHeader } from '../components/PageHeader';
import type { ItemType, PlannerItem, WaterSettings } from '../types';

interface RoutinePageProps {
  items: PlannerItem[];
  water: WaterSettings;
  onWaterAdd: () => void;
  onWaterRemove: () => void;
  onWaterReset: () => void;
  onQuickAdd: (type: ItemType) => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
}

export function RoutinePage({
  items,
  water,
  onWaterAdd,
  onWaterRemove,
  onWaterReset,
  onQuickAdd,
  onDone,
  onSnooze,
  onDelete,
}: RoutinePageProps) {
  const workouts = items.filter((i) => !i.deletedAt && i.status === 'active' && i.type === 'workout');
  const medicines = items.filter(
    (i) => !i.deletedAt && i.status === 'active' && i.type === 'medicine',
  );
  const waterPct = Math.min(100, Math.round((water.todayCount / Math.max(1, water.dailyGoal)) * 100));

  return (
    <div className="animate-page-in space-y-6">
      <PageHeader
        eyebrow="Daily Habits"
        title="Routine & Health"
        subtitle="Stay hydrated, hit workouts, and never miss a dose."
      />

      {/* Hydration Hero Card */}
      <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-cyan-500 via-sky-600 to-indigo-700 p-6 text-white shadow-xl shadow-cyan-900/15">
        <div className="pk-hero-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-cyan-100">
              <Droplets className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Daily Hydration</span>
            </div>
            <p className="mt-2 font-display text-4xl font-extrabold">
              {water.todayCount}{' '}
              <span className="text-xl font-semibold text-cyan-100">/ {water.dailyGoal} glass</span>
            </p>
            <p className="mt-1 text-xs text-cyan-100/90">
              Every {water.intervalMinutes} min · {water.startHour}:00 to {water.endHour}:00
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onWaterRemove}
              aria-label="Remove one glass"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              <Minus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onWaterAdd}
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-5 text-sm font-bold text-sky-700 shadow-sm transition-colors hover:bg-cyan-50"
            >
              <Plus className="h-4 w-4" />
              +1 Glass
            </button>
            <button
              type="button"
              onClick={onWaterReset}
              aria-label="Reset water count"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-5 h-3 overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Workouts */}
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

        {/* Medicines */}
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
              No medicines added yet. Always keep your standard iPhone Clock alarm for critical
              doses.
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
