import {
  Activity,
  BookText,
  ChevronRight,
  Droplets,
  Footprints,
  Plus,
  Wallet,
} from 'lucide-react';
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
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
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
      {/* Editorial Instrument Serif Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] pk-text-muted">
            {dateLabel}
          </p>
          <h1 className="mt-1 font-serif-display text-[42px] leading-[1.02] text-black dark:text-white sm:text-[52px]">
            {greeting}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddWater(1)}
            className="pk-card inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-semibold text-black hover:bg-black/[0.03] dark:text-white dark:hover:bg-white/[0.05]"
          >
            <Droplets className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
            <span className="tabular-nums">
              +1L ({data.water.todayLiters.toFixed(1)}/{data.water.dailyGoalL.toFixed(1)}L)
            </span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd('task')}
            className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066D6] dark:bg-[#0A84FF]"
          >
            <Plus className="h-4 w-4 stroke-[2.3]" />
            New Item
          </button>
        </div>
      </header>

      {/* Classic iOS Inset Grouped Summary List */}
      <section className="pk-card overflow-hidden divide-y" style={{ borderColor: 'var(--border-default)' }}>
        <div className="grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4" style={{ borderColor: 'var(--border-default)' }}>
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex items-center justify-between p-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
          >
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium pk-text-muted">
                <Droplets className="h-3.5 w-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
                Hydration (1L bottles)
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                {data.water.todayLiters.toFixed(1)}
                <span className="ml-1 text-sm font-normal pk-text-muted">
                  / {data.water.dailyGoalL.toFixed(1)} L
                </span>
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC] dark:text-[#48484A]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex items-center justify-between p-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
          >
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium pk-text-muted">
                <Footprints className="h-3.5 w-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
                Steps today
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                {data.fitness.todaySteps.toLocaleString('en-IN')}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC] dark:text-[#48484A]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('money')}
            className="flex items-center justify-between p-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
          >
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium pk-text-muted">
                <Wallet className="h-3.5 w-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
                {remainingBudget >= 0 ? 'Left this month' : 'Over budget'}
              </p>
              <p
                className={`mt-1.5 text-2xl font-semibold tracking-tight tabular-nums ${
                  remainingBudget < 0 ? 'text-[#FF3B30] dark:text-[#FF453A]' : ''
                }`}
              >
                ₹{Math.abs(remainingBudget).toLocaleString('en-IN')}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC] dark:text-[#48484A]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex items-center justify-between p-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
          >
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium pk-text-muted">
                <Activity className="h-3.5 w-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
                Last run pace
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
                {latestRun
                  ? formatPace(latestRun.distanceKm, latestRun.durationMinutes).replace(' /km', '')
                  : '—'}
                {latestRun && <span className="ml-1 text-sm font-normal pk-text-muted">/km</span>}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC] dark:text-[#48484A]" />
          </button>
        </div>
      </section>

      {/* Main two-column agenda */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {grouped.overdue.length > 0 && (
            <section className="space-y-2">
              <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FF3B30] dark:text-[#FF453A]">
                Overdue · {grouped.overdue.length}
              </h2>
              <div className="space-y-2">{renderList(grouped.overdue, true)}</div>
            </section>
          )}

          <section className="space-y-2">
            <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] pk-text-muted">
              Today · {grouped.today.length}
            </h2>
            {grouped.today.length === 0 ? (
              <div className="pk-card p-8 text-center">
                <p className="font-serif-display text-2xl">Nothing left for today</p>
                <p className="mt-1 text-xs pk-text-muted">
                  Clear schedule. Log a run, write in your journal, or plan tomorrow.
                </p>
              </div>
            ) : (
              <div className="space-y-2">{renderList(grouped.today)}</div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] pk-text-muted">
                Upcoming · {grouped.upcoming.length}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-medium text-[#007AFF] hover:underline dark:text-[#0A84FF]"
              >
                Calendar
              </button>
            </div>
            {grouped.upcoming.length === 0 ? (
              <div className="pk-card p-5 text-center text-xs pk-text-muted">
                No upcoming items.
              </div>
            ) : (
              <div className="space-y-2">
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
            className="pk-card flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
          >
            <span className="flex items-center gap-3">
              <BookText className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
              <span>
                <span className="block text-sm font-semibold">Daily Journal</span>
                <span className="block text-xs pk-text-muted tabular-nums">
                  {data.journal.length} entries saved
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC] dark:text-[#48484A]" />
          </button>
        </aside>
      </div>
    </div>
  );
}
