import { useMemo, useState } from 'react';
import { CalendarHeart, Plus, Ticket } from 'lucide-react';
import { ItemCard } from '../components/ItemCard';
import { PageHeader } from '../components/PageHeader';
import type { ItemType, PlannerItem } from '../types';

interface EventsPageProps {
  items: PlannerItem[];
  onQuickAdd: (type: ItemType) => void;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration: (id: string) => void;
}

type FilterKey = 'all' | 'event' | 'registration' | 'pending_reg';

export function EventsPage({
  items,
  onQuickAdd,
  onDone,
  onSnooze,
  onDelete,
  onToggleRegistration,
}: EventsPageProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const base = useMemo(
    () =>
      items
        .filter(
          (i) =>
            !i.deletedAt &&
            i.status === 'active' &&
            (i.type === 'event' || i.type === 'registration'),
        )
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [items],
  );

  const filtered = useMemo(() => {
    if (filter === 'event') return base.filter((i) => i.type === 'event');
    if (filter === 'registration') return base.filter((i) => i.type === 'registration');
    if (filter === 'pending_reg') {
      return base.filter((i) => i.type === 'registration' && !i.registrationDone);
    }
    return base;
  }, [base, filter]);

  const pendingRegCount = base.filter((i) => i.type === 'registration' && !i.registrationDone).length;

  return (
    <div className="animate-page-in">
      <PageHeader
        eyebrow="Upcoming"
        title="Events & Registrations"
        subtitle="Functions, college fests, meetups, registration deadlines, fees & links."
        action={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onQuickAdd('event')}
              className="pk-subtle inline-flex h-10 items-center gap-1.5 px-3.5 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <CalendarHeart className="h-4 w-4 text-violet-500" />
              Event
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd('registration')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 text-xs font-bold text-white hover:bg-amber-600"
            >
              <Plus className="h-4 w-4" />
              Registration
            </button>
          </div>
        }
      />

      {/* Segmented filter bar */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(
          [
            ['all', `All (${base.length})`],
            ['event', 'Events & Functions'],
            ['registration', 'Registrations'],
            ['pending_reg', `Pending (${pendingRegCount})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
              filter === key
                ? 'bg-slate-900 text-white dark:bg-indigo-600'
                : 'pk-card text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="pk-card flex flex-col items-center p-10 text-center">
          <Ticket className="h-8 w-8 text-amber-500" />
          <p className="mt-3 font-display text-base font-bold">No items in this view</p>
          <p className="mt-1 text-xs pk-text-muted">
            Add an upcoming event, function, or registration deadline so you never miss it.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isOverdue={new Date(item.dueAt).getTime() < Date.now()}
              onDone={onDone}
              onSnooze={onSnooze}
              onDelete={onDelete}
              onToggleRegistration={onToggleRegistration}
            />
          ))}
        </div>
      )}
    </div>
  );
}
