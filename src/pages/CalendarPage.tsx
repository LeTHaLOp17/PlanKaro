import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { ITEM_TYPE_META, WEEKDAY_SHORT } from '../lib/meta';
import { getLocalDateKey } from '../lib/schedule';
import type { PlannerItem } from '../types';

interface CalendarPageProps {
  items: PlannerItem[];
  onAddOnDate: (isoDate: string) => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration: (id: string) => void;
  onAdvanceLinkedIn: (id: string) => void;
}

export function CalendarPage({
  items,
  onAddOnDate,
  onDone,
  onSnooze,
  onDelete,
  onToggleRegistration,
  onAdvanceLinkedIn,
}: CalendarPageProps) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedKey, setSelectedKey] = useState(() => getLocalDateKey());

  const byDay = useMemo(() => {
    const map = new Map<string, PlannerItem[]>();
    for (const item of items) {
      if (item.deletedAt) continue;
      const key = getLocalDateKey(new Date(item.dueAt));
      const existing = map.get(key) ?? [];
      existing.push(item);
      map.set(key, existing);
    }
    return map;
  }, [items]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = getLocalDateKey();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const selectedItems = (byDay.get(selectedKey) ?? []).sort(
    (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime(),
  );

  const selectedDateLabel = new Date(`${selectedKey}T12:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="animate-page-in">
      <PageHeroBanner
        theme="calendar"
        eyebrow="Schedule"
        title="Calendar"
        subtitle="See every event, deadline, assignment & workout across the month."
        milestones={[
          { label: 'Total scheduled', value: `${items.filter((i) => !i.deletedAt && i.status === 'active').length}`, pct: Math.min(100, items.length * 15) },
          { label: 'Selected day', value: `${selectedItems.length}`, pct: Math.min(100, selectedItems.length * 35) },
        ]}
        action={
          <button
            type="button"
            onClick={() => onAddOnDate(new Date(`${selectedKey}T10:00:00`).toISOString())}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#1e3a8a] shadow-sm hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" />
            Add on day
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Month Grid */}
        <section className="pk-card p-4 sm:p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              {cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month - 1, 1))}
                aria-label="Previous month"
                className="pk-subtle flex h-9 w-9 items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedKey(getLocalDateKey(now));
                }}
                className="pk-subtle h-9 px-3 text-xs font-semibold"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setCursor(new Date(year, month + 1, 1))}
                aria-label="Next month"
                className="pk-subtle flex h-9 w-9 items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-bold uppercase pk-text-muted">
            {WEEKDAY_SHORT.map((d, i) => (
              <span key={i} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((date, idx) => {
              if (!date) return <div key={`empty-${idx}`} />;
              const key = getLocalDateKey(date);
              const dayItems = byDay.get(key) ?? [];
              const isSelected = key === selectedKey;
              const isToday = key === todayKey;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`flex min-h-[52px] flex-col items-center justify-between rounded-2xl p-1.5 text-sm font-semibold transition-colors sm:min-h-[64px] sm:p-2 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : isToday
                        ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-700'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span>{date.getDate()}</span>
                  <div className="flex items-center gap-1">
                    {dayItems.slice(0, 3).map((item) => (
                      <span
                        key={item.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-white' : ITEM_TYPE_META[item.type].dotClass
                        }`}
                      />
                    ))}
                    {dayItems.length > 3 && (
                      <span className="text-[9px] font-bold opacity-80">+</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Agenda */}
        <section className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">{selectedDateLabel}</h2>
            <span className="pk-subtle px-2.5 py-1 text-xs font-semibold">
              {selectedItems.length} items
            </span>
          </div>

          {selectedItems.length === 0 ? (
            <div className="pk-card p-8 text-center">
              <p className="text-sm font-semibold">Nothing scheduled on this day</p>
              <p className="mt-1 text-xs pk-text-muted">
                Tap &ldquo;Add on day&rdquo; to plan an event, post, or workout.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedItems.map((item) => (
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
        </section>
      </div>
    </div>
  );
}
