import {
  Activity,
  BookText,
  Droplets,
  Footprints,
  Plus,
  Sparkles,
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
  const greeting = hour < 12 ? 'Rise & shine' : hour < 17 ? 'Keep crushing it' : 'Hey, night owl';
  const dateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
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
      {/* Playful Coral Hero Banner */}
      <section className="rounded-[26px] border-2 border-[#1E1A2B] bg-[#FF5C35] p-6 text-white shadow-[5px_5px_0_#1E1A2B] dark:border-white/30 dark:shadow-[5px_5px_0_rgba(0,0,0,0.75)]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E1A2B] bg-[#FFC93C] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1E1A2B]">
              <Sparkles className="h-3 w-3 stroke-[2.5]" />
              {dateLabel}
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              {greeting}!
            </h1>
            <p className="mt-1 text-sm font-semibold text-white/95">
              {grouped.today.length} things to do today · {data.water.todayLiters.toFixed(1)}L drunk
              so far
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onQuickAdd('task')}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border-2 border-[#1E1A2B] bg-white px-4 text-xs font-extrabold text-[#1E1A2B] shadow-[2px_2px_0_#1E1A2B] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <Plus className="h-4 w-4 stroke-[3]" />
                Quick Add
              </button>
              <button
                type="button"
                onClick={() => onAddWater(1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border-2 border-[#1E1A2B] bg-[#2DD4BF] px-4 text-xs font-extrabold text-[#1E1A2B] shadow-[2px_2px_0_#1E1A2B] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <Droplets className="h-4 w-4 stroke-[2.5]" />
                +1L Bottle!
              </button>
            </div>
          </div>

          <div className="self-start rounded-2xl border-2 border-[#1E1A2B] bg-[#1E1A2B] px-5 py-3.5 text-center text-white sm:self-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFC93C]">
              Active Tasks
            </p>
            <p className="mt-0.5 font-display text-4xl font-extrabold tabular-nums">
              {grouped.today.length + grouped.overdue.length}
            </p>
          </div>
        </div>
      </section>

      {/* Playful Color-Blocked Sticker KPIs */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="rounded-[20px] border-2 border-[#1E1A2B] bg-[#38BDF8] p-4 text-left text-[#1E1A2B] shadow-[3px_3px_0_#1E1A2B] transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <Droplets className="h-5 w-5 stroke-[2.4]" />
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">
            {data.water.todayLiters.toFixed(1)}L
          </p>
          <p className="text-xs font-bold opacity-85">of {data.water.dailyGoalL.toFixed(1)}L water</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="rounded-[20px] border-2 border-[#1E1A2B] bg-[#2DD4BF] p-4 text-left text-[#1E1A2B] shadow-[3px_3px_0_#1E1A2B] transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <Footprints className="h-5 w-5 stroke-[2.4]" />
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">
            {data.fitness.todaySteps.toLocaleString('en-IN')}
          </p>
          <p className="text-xs font-bold opacity-85">walking steps</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('money')}
          className="rounded-[20px] border-2 border-[#1E1A2B] bg-[#FFC93C] p-4 text-left text-[#1E1A2B] shadow-[3px_3px_0_#1E1A2B] transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <Wallet className="h-5 w-5 stroke-[2.4]" />
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">
            ₹{Math.abs(remainingBudget).toLocaleString('en-IN')}
          </p>
          <p className="text-xs font-bold opacity-85">
            {remainingBudget >= 0 ? 'safe left this mo' : 'over budget!'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('routine')}
          className="rounded-[20px] border-2 border-[#1E1A2B] bg-[#FB7185] p-4 text-left text-[#1E1A2B] shadow-[3px_3px_0_#1E1A2B] transition-transform hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <Activity className="h-5 w-5 stroke-[2.4]" />
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">
            {latestRun
              ? formatPace(latestRun.distanceKm, latestRun.durationMinutes).replace(' /km', '')
              : '—'}
          </p>
          <p className="text-xs font-bold opacity-85">last run min/km</p>
        </button>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {grouped.overdue.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#F43F5E]">
                Overdue ({grouped.overdue.length})
              </h2>
              <div className="space-y-2.5">{renderList(grouped.overdue, true)}</div>
            </section>
          )}

          <section className="space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider pk-text-muted">
              Today&apos;s Quest ({grouped.today.length})
            </h2>
            {grouped.today.length === 0 ? (
              <div className="pk-card p-8 text-center">
                <p className="font-display text-xl font-extrabold">All done for today!</p>
                <p className="mt-1 text-xs font-medium pk-text-muted">
                  Take a walk, log a run, or write in your journal.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">{renderList(grouped.today)}</div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold uppercase tracking-wider pk-text-muted">
                Coming Up ({grouped.upcoming.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-extrabold text-[#FF5C35] hover:underline"
              >
                Calendar →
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
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1E1A2B] bg-[#FFC93C] text-[#1E1A2B]">
              <BookText className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold">Daily Journal</span>
              <span className="block text-xs font-medium pk-text-muted tabular-nums">
                {data.journal.length} entries saved
              </span>
            </span>
          </button>
        </aside>
      </div>
    </div>
  );
}
