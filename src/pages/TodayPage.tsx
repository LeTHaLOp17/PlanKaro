import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Linkedin,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { SpotlightCard } from '../components/SpotlightCard';
import type { GroupedItems } from '../lib/schedule';
import type { ItemType, PlanKaroData, PlannerItem, TabKey } from '../types';

interface TodayPageProps {
  data: PlanKaroData;
  grouped: GroupedItems;
  eventsCount: number;
  linkedinActiveCount: number;
  onNavigate: (tab: TabKey) => void;
  onQuickAdd: (type?: ItemType) => void;
  onWaterAdd: () => void;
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
  onWaterAdd,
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
    Math.round((data.water.todayCount / Math.max(1, data.water.dailyGoal)) * 100),
  );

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
      {/* Hero Banner with React Bits dot-grid texture */}
      <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-6 text-white shadow-xl shadow-indigo-950/20">
        <div className="pk-hero-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-100 backdrop-blur">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {dateLabel}
            </p>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {greeting}, PlanKaro
            </h1>
            <p className="mt-1 max-w-md text-sm text-indigo-100/90">
              {grouped.overdue.length > 0
                ? `${grouped.overdue.length} overdue and ${grouped.today.length} planned for today.`
                : grouped.today.length > 0
                  ? `${grouped.today.length} focused items scheduled for today.`
                  : 'Clear schedule — great time to plan events or draft a LinkedIn post.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onQuickAdd('task')}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Quick Add
              </button>
              <button
                type="button"
                onClick={onWaterAdd}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
              >
                <Droplets className="h-4 w-4" aria-hidden="true" />
                +1 Glass ({data.water.todayCount}/{data.water.dailyGoal})
              </button>
            </div>
          </div>

          {/* Crisp SVG progress ring */}
          <div className="flex items-center gap-4 self-start rounded-2xl bg-white/10 p-4 backdrop-blur sm:self-center">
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
                  stroke="#34d399"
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
              <p className="text-xs font-semibold text-indigo-100">Today</p>
              <p className="text-sm font-bold">
                {completedToday} of {totalToday || 0} done
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento KPI grid */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SpotlightCard className="p-4">
          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <CalendarDays className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold">{eventsCount}</p>
            <p className="text-xs font-medium pk-text-muted">Events &amp; Regs</p>
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-4">
          <button
            type="button"
            onClick={() => onNavigate('linkedin')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
                <Linkedin className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold">{linkedinActiveCount}</p>
            <p className="text-xs font-medium pk-text-muted">LinkedIn Queue</p>
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-4">
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400">
                <Droplets className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">{waterPct}%</span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold">
              {data.water.todayCount}/{data.water.dailyGoal}
            </p>
            <p className="text-xs font-medium pk-text-muted">Water Glasses</p>
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-4">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex w-full flex-col text-left"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Send className="h-4 w-4" />
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  data.settings.telegramHandle ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </div>
            <p className="mt-3 font-display text-lg font-extrabold leading-tight">
              {data.settings.telegramHandle ? 'Connected' : 'Bot Ready'}
            </p>
            <p className="text-xs font-medium pk-text-muted">Telegram Alerts</p>
          </button>
        </SpotlightCard>
      </section>

      {/* Main two-column agenda on desktop */}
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
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider pk-text-muted">
                Today&apos;s Focus ({grouped.today.length})
              </h2>
            </div>
            {grouped.today.length === 0 ? (
              <div className="pk-card flex flex-col items-center p-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <p className="mt-3 font-display text-base font-bold">Everything clear for today</p>
                <p className="mt-1 text-xs pk-text-muted">
                  Add a task, event registration, or LinkedIn post idea to keep momentum.
                </p>
                <button
                  type="button"
                  onClick={() => onQuickAdd('task')}
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Add first item
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">{renderList(grouped.today)}</div>
            )}
          </section>
        </div>

        {/* Upcoming rail */}
        <aside className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider pk-text-muted">
              Upcoming ({grouped.upcoming.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Open Calendar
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
