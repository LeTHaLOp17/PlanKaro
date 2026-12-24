import { Activity, BookText, Droplets, Footprints, Plus, Wallet } from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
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

export function TodayPage({
  data,
  grouped,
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
  const greeting =
    hour < 12 ? 'Slow morning' : hour < 17 ? 'Easy afternoon' : 'Calm evening';
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const todayKey = getLocalDateKey();
  const monthPrefix = todayKey.slice(0, 7);
  const monthSpent = data.money.expenses
    .filter((e) => e.date.startsWith(monthPrefix))
    .reduce((sum, e) => sum + e.amountInr, 0);
  const remainingBudget = data.money.monthlyBudgetInr - monthSpent;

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
      {/* Calm Sage & Linen Hero */}
      <section className="rounded-[26px] bg-[#E6EFE9] p-6 dark:bg-[#1E2A25]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C7C6D] dark:text-[#8AB09D]">
              {dateLabel}
            </p>
            <h1 className="mt-1.5 font-serif-display text-[36px] leading-tight text-[#272D29] dark:text-[#EEF2EF] sm:text-[42px]">
              {greeting}.
            </h1>
            <p className="mt-1 text-sm text-[#515953] dark:text-[#C5CEC8]">
              {grouped.today.length} gentle focus items today · take it one step at a time.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onAddWater(1)}
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-white/80 px-4 text-xs font-semibold text-[#3C564A] transition-colors hover:bg-white dark:bg-white/10 dark:text-[#EEF2EF]"
            >
              <Droplets className="h-4 w-4 text-[#5C7C6D] dark:text-[#8AB09D]" />
              <span className="tabular-nums">
                +1L ({data.water.todayLiters.toFixed(1)}/{data.water.dailyGoalL.toFixed(1)}L)
              </span>
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd('task')}
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#5C7C6D] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#496658] dark:bg-[#8AB09D] dark:text-[#141917]"
            >
              <Plus className="h-4 w-4" />
              Add item
            </button>
          </div>
        </div>
      </section>

      {/* Soft Pillowy KPI Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="pk-card p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <Droplets className="h-4 w-4 text-[#5C7C6D] dark:text-[#8AB09D]" />
          <p className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums">
            {data.water.todayLiters.toFixed(1)}L
          </p>
          <p className="text-xs pk-text-muted">of {data.water.dailyGoalL.toFixed(1)}L water</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="pk-card p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <Footprints className="h-4 w-4 text-[#5C7C6D] dark:text-[#8AB09D]" />
          <p className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums">
            {data.fitness.todaySteps.toLocaleString('en-IN')}
          </p>
          <p className="text-xs pk-text-muted">walking steps</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('money')}
          className="pk-card p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <Wallet className="h-4 w-4 text-[#C89F87]" />
          <p className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums">
            ₹{Math.abs(remainingBudget).toLocaleString('en-IN')}
          </p>
          <p className="text-xs pk-text-muted">
            {remainingBudget >= 0 ? 'safe left this month' : 'over budget'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="pk-card p-4 text-left transition-transform hover:-translate-y-0.5"
        >
          <Activity className="h-4 w-4 text-[#5C7C6D] dark:text-[#8AB09D]" />
          <p className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums">
            {latestRun
              ? formatPace(latestRun.distanceKm, latestRun.durationMinutes).replace(' /km', '')
              : '—'}
          </p>
          <p className="text-xs pk-text-muted">last run min/km</p>
        </button>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {grouped.overdue.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B86E58]">
                Catch up · {grouped.overdue.length}
              </h2>
              <div className="space-y-2.5">{renderList(grouped.overdue, true)}</div>
            </section>
          )}

          <section className="space-y-2.5">
            <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] pk-text-muted">
              Today · {grouped.today.length}
            </h2>
            {grouped.today.length === 0 ? (
              <div className="pk-card p-8 text-center">
                <p className="font-serif-display text-2xl">All caught up</p>
                <p className="mt-1 text-xs pk-text-muted">
                  Enjoy the breather, take a walk, or jot a quick journal note.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">{renderList(grouped.today)}</div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] pk-text-muted">
                Upcoming · {grouped.upcoming.length}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-semibold text-[#5C7C6D] hover:underline dark:text-[#8AB09D]"
              >
                Calendar
              </button>
            </div>
            {grouped.upcoming.length === 0 ? (
              <div className="pk-card p-5 text-center text-xs pk-text-muted">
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
          </div>

          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="pk-card flex w-full items-center gap-3 p-4 text-left transition-transform hover:-translate-y-0.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E6EFE9] text-[#5C7C6D] dark:bg-[#8AB09D]/15 dark:text-[#8AB09D]">
              <BookText className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-sm font-semibold">Daily Journal</span>
              <span className="block text-xs pk-text-muted tabular-nums">
                {data.journal.length} entries saved
              </span>
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
}
