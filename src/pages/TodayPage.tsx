import {
  Activity,
  ArrowUpRight,
  BookText,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Footprints,
  Plus,
  Sparkles,
} from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { SpotlightCard } from '../components/SpotlightCard';
import { formatPace, type GroupedItems } from '../lib/schedule';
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

export function TodayPage({
  data,
  grouped,
  eventsCount,
  linkedinActiveCount,
  onNavigate,
  onQuickAdd,
  onAddWater,
  onDone,
  onSnooze,
  onDelete,
  onToggleRegistration,
  onAdvanceLinkedIn,
}: TodayPageProps) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const completedToday = data.completions.filter(
    (c) => new Date(c.actedAt).toDateString() === new Date().toDateString(),
  ).length;
  const totalToday = completedToday + grouped.today.length + grouped.overdue.length;
  const progressPct = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 100;
  const waterPct = Math.min(
    100,
    Math.round((data.water.todayLiters / Math.max(0.5, data.water.dailyGoalL)) * 100),
  );
  const stepsPct = Math.min(
    100,
    Math.round((data.fitness.todaySteps / Math.max(1, data.fitness.stepGoal)) * 100),
  );
  const latestRun = data.fitness.runs[0];

  const renderList = (items: PlannerItem[], isOverdue = false) =>
    items.map((item) => (
      <ItemCard
        key={item.id}
        item={item}
        isOverdue={isOverdue}
        onDone={onDone}
        onSnooze={onSnooze}
        onDelete={onDelete}
        onToggleRegistration={onToggleRegistration}
        onAdvanceLinkedIn={onAdvanceLinkedIn}
      />
    ));

  return (
    <div className="animate-page-in space-y-6">
      {/* Purple iOS Glass Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-purple-600 via-violet-700 to-fuchsia-700 p-6 text-white shadow-2xl shadow-purple-950/30">
        <div className="pk-hero-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-100 backdrop-blur-md">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {dateLabel}
            </p>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {greeting}, PlanKaro
            </h1>
            <p className="mt-1 max-w-md text-sm text-purple-100/90">
              {grouped.overdue.length > 0
                ? `${grouped.overdue.length} overdue and ${grouped.today.length} planned for today.`
                : grouped.today.length > 0
                  ? `${grouped.today.length} focused items scheduled · ${eventsCount} events · ${linkedinActiveCount} posts.`
                  : 'All clear — great time to run, write your journal, or plan a post.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onQuickAdd('task')}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-purple-700 shadow-sm hover:bg-purple-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Quick Add
              </button>
              <button
                type="button"
                onClick={() => onAddWater(1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
              >
                <Droplets className="h-4 w-4" aria-hidden="true" />
                +1L Bottle ({data.water.todayLiters.toFixed(1)}/{data.water.dailyGoalL.toFixed(1)}L)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 self-start rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md sm:self-center">
            <div className="relative h-16 w-16 shrink-0">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="3.2"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="#e9d5ff"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeDasharray={`${(progressPct / 100) * 97.4} 97.4`}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">
                {progressPct}%
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-purple-100">Today</p>
              <p className="text-sm font-bold">
                {completedToday} of {totalToday || 0} done
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento KPI grid */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SpotlightCard className="p-4" spotlightColor="rgba(139, 92, 246, 0.2)">
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300">
                <Droplets className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-purple-600 dark:text-purple-300">
                {waterPct}%
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold">
              {data.water.todayLiters.toFixed(1)}L
            </p>
            <p className="text-xs font-medium pk-text-muted">
              of {data.water.dailyGoalL.toFixed(1)}L (1L bottles)
            </p>
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-4" spotlightColor="rgba(192, 38, 211, 0.18)">
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-950/60 dark:text-fuchsia-300">
                <Footprints className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-fuchsia-600 dark:text-fuchsia-300">
                {stepsPct}%
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold">
              {data.fitness.todaySteps.toLocaleString('en-IN')}
            </p>
            <p className="text-xs font-medium pk-text-muted">Walking Steps</p>
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-4" spotlightColor="rgba(124, 58, 237, 0.2)">
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300">
                <Activity className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-3 font-display text-xl font-extrabold">
              {latestRun ? formatPace(latestRun.distanceKm, latestRun.durationMinutes) : 'No run'}
            </p>
            <p className="text-xs font-medium pk-text-muted">
              {latestRun ? `Last: ${latestRun.distanceKm} km` : 'Log a run'}
            </p>
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-4" spotlightColor="rgba(168, 85, 247, 0.2)">
          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                <BookText className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold">{data.journal.length}</p>
            <p className="text-xs font-medium pk-text-muted">Journal Entries</p>
          </button>
        </SpotlightCard>
      </section>

      {/* Main agenda */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {grouped.overdue.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Overdue ({grouped.overdue.length})
              </h2>
              <div className="space-y-2.5">{renderList(grouped.overdue, true)}</div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider pk-text-muted">
              Today&apos;s Focus ({grouped.today.length})
            </h2>
            {grouped.today.length === 0 ? (
              <div className="pk-card flex flex-col items-center p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <p className="mt-3 font-display text-base font-bold">Everything clear for today</p>
                <p className="mt-1 text-xs pk-text-muted">
                  Add an assignment, event registration, or LinkedIn post idea.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">{renderList(grouped.today)}</div>
            )}
          </section>
        </div>

        <aside className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider pk-text-muted">
              Upcoming ({grouped.upcoming.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:underline dark:text-purple-400"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Calendar
            </button>
          </div>
          {grouped.upcoming.length === 0 ? (
            <div className="pk-card p-6 text-center text-xs pk-text-muted">
              Nothing upcoming yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {grouped.upcoming.slice(0, 5).map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  compact
                  onDone={onDone}
                  onSnooze={onSnooze}
                  onDelete={onDelete}
                  onToggleRegistration={onToggleRegistration}
                  onAdvanceLinkedIn={onAdvanceLinkedIn}
                />
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
