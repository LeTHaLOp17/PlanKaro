import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  GripVertical,
  Plus,
  Sparkles,
} from 'lucide-react';
import { INDIAN_FESTIVALS_2026_2027 } from '../lib/festivals';
import { getLocalDateKey } from '../lib/schedule';
import type {
  ApplicationEntry,
  BirthdayEntry,
  ItemType,
  Milestone,
  PlannerItem,
  Priority,
  RepeatRule,
  TabKey,
  Trip,
} from '../types';

type CalKind = 'work' | 'me' | 'family' | 'health' | 'money' | 'trip';

const KIND_META: Record<
  CalKind,
  {
    label: string;
    dot: string;
    bar: string;
    pillBg: string;
    pillText: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  work: {
    label: 'Work',
    dot: 'bg-[#3451e8]',
    bar: 'bg-[#3451e8]',
    pillBg: 'bg-[#e8ecff] dark:bg-[#222c58]',
    pillText: 'text-[#2238c2] dark:text-[#a8b6ff]',
    badgeBg: 'bg-[#e8ecff] dark:bg-[#222c58]',
    badgeText: 'text-[#3451e8] dark:text-[#9cb0ff]',
  },
  me: {
    label: 'Me',
    dot: 'bg-[#7c5cff]',
    bar: 'bg-[#7c5cff]',
    pillBg: 'bg-[#efeaff] dark:bg-[#2a2453]',
    pillText: 'text-[#5c3ee0] dark:text-[#c0b0ff]',
    badgeBg: 'bg-[#efeaff] dark:bg-[#2a2453]',
    badgeText: 'text-[#7c5cff] dark:text-[#b6a3ff]',
  },
  family: {
    label: 'Family',
    dot: 'bg-[#e0559b]',
    bar: 'bg-[#e0559b]',
    pillBg: 'bg-[#ffe6f3] dark:bg-[#3a1f38]',
    pillText: 'text-[#b53277] dark:text-[#f5a0cd]',
    badgeBg: 'bg-[#ffe6f3] dark:bg-[#3a1f38]',
    badgeText: 'text-[#e0559b] dark:text-[#f283ba]',
  },
  health: {
    label: 'Health',
    dot: 'bg-[#0e9f6e]',
    bar: 'bg-[#0e9f6e]',
    pillBg: 'bg-[#e0f6ec] dark:bg-[#14352f]',
    pillText: 'text-[#0b7a55] dark:text-[#6fe0b7]',
    badgeBg: 'bg-[#e0f6ec] dark:bg-[#14352f]',
    badgeText: 'text-[#0e9f6e] dark:text-[#3bd6a0]',
  },
  money: {
    label: 'Money',
    dot: 'bg-[#d48a00]',
    bar: 'bg-[#d48a00]',
    pillBg: 'bg-[#fff3d1] dark:bg-[#392d18]',
    pillText: 'text-[#9a6300] dark:text-[#f5c868]',
    badgeBg: 'bg-[#fff3d1] dark:bg-[#392d18]',
    badgeText: 'text-[#b87600] dark:text-[#f0ae35]',
  },
  trip: {
    label: 'Trips',
    dot: 'bg-[#e5486a]',
    bar: 'bg-[#e5486a]',
    pillBg: 'bg-[#ffe8ee] dark:bg-[#3a1f30]',
    pillText: 'text-[#bf2d4e] dark:text-[#ff9bb0]',
    badgeBg: 'bg-[#ffe8ee] dark:bg-[#3a1f30]',
    badgeText: 'text-[#e5486a] dark:text-[#ff7390]',
  },
};

const KIND_ORDER: CalKind[] = ['work', 'me', 'family', 'health', 'money', 'trip'];
const MON_WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const TIME_OPTIONS = [
  { value: 'all', label: 'All day' },
  { value: '07:00', label: '07:00' },
  { value: '08:00', label: '08:00' },
  { value: '09:00', label: '09:00' },
  { value: '10:00', label: '10:00' },
  { value: '11:30', label: '11:30' },
  { value: '13:00', label: '13:00' },
  { value: '15:00', label: '15:00' },
  { value: '17:00', label: '17:00' },
  { value: '18:30', label: '18:30' },
  { value: '20:00', label: '20:00' },
];

interface UnifiedEntry {
  id: string;
  itemId?: string; // present when backed by PlannerItem
  dateKey: string;
  title: string;
  kind: CalKind;
  timeLabel?: string; // e.g. "09:30"
  sortMinutes: number;
  isTask: boolean;
  done: boolean;
  sourceLabel: string;
  sourceTab: TabKey;
  subtitle?: string;
  draggable: boolean;
}

interface UnscheduledChip {
  id: string;
  title: string;
  kind: CalKind;
  itemId?: string;
  defaultType: ItemType;
}

function itemTypeToKind(type: ItemType): CalKind {
  switch (type) {
    case 'assignment':
    case 'task':
    case 'linkedin':
      return 'work';
    case 'workout':
    case 'medicine':
    case 'water':
      return 'health';
    case 'registration':
      return 'money';
    case 'event':
    default:
      return 'me';
  }
}

function formatTime24(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function getMondayStart(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function buildMonthGrid(year: number, month: number): { date: Date; inMonth: boolean }[] {
  const firstOfMonth = new Date(year, month, 1);
  const start = getMondayStart(firstOfMonth);
  const cells: { date: Date; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({ date: d, inMonth: d.getMonth() === month });
  }
  return cells;
}

function buildWeekGrid(selectedKey: string): Date[] {
  const start = getMondayStart(new Date(`${selectedKey}T12:00:00`));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function relDaysLabel(dateKey: string, todayKey: string): string {
  const a = new Date(`${todayKey}T00:00:00`).getTime();
  const b = new Date(`${dateKey}T00:00:00`).getTime();
  const diff = Math.round((b - a) / 86_400_000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return `${diff}d`;
}

interface CalendarPageProps {
  items: PlannerItem[];
  birthdays: BirthdayEntry[];
  trips: Trip[];
  applications: ApplicationEntry[];
  milestones: Milestone[];
  onAddOnDate: (isoDate: string) => void;
  onAddItem: (input: {
    type: ItemType;
    title: string;
    dueAt: string;
    repeatRule: RepeatRule;
    priority: Priority;
    notes?: string;
  }) => void;
  onMoveItemDate: (id: string, dateKey: string, hour?: number) => void;
  onDone: (id: string) => void;
  onDelete: (id: string) => void;
  onNavigate: (tab: TabKey) => void;
}

export function CalendarPage({
  items,
  birthdays,
  trips,
  applications,
  milestones,
  onAddOnDate,
  onAddItem,
  onMoveItemDate,
  onDone,
  onNavigate,
}: CalendarPageProps) {
  const todayKey = getLocalDateKey();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [activeKinds, setActiveKinds] = useState<Set<CalKind>>(() => new Set(KIND_ORDER));
  const [dragHoverKey, setDragHoverKey] = useState<string | null>(null);
  const [draggingEntry, setDraggingEntry] = useState<{ kind: 'item' | 'chip'; id: string; chip?: UnscheduledChip } | null>(null);

  // Inline quick-add card state
  const [addMode, setAddMode] = useState<'event' | 'task'>('event');
  const [addTitle, setAddTitle] = useState('');
  const [addCategory, setAddCategory] = useState<ItemType>('event');
  const [addTime, setAddTime] = useState('all');

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const toggleKind = (kind: CalKind) => {
    setActiveKinds((prev) => {
      if (prev.size === KIND_ORDER.length) {
        return new Set([kind]);
      }
      const next = new Set(prev);
      if (next.has(kind)) {
        next.delete(kind);
        if (next.size === 0) return new Set(KIND_ORDER);
      } else {
        next.add(kind);
      }
      return next;
    });
  };

  // Build unified entries across ALL PlanKaro sources
  const allEntries = useMemo<UnifiedEntry[]>(() => {
    const list: UnifiedEntry[] = [];

    for (const item of items) {
      if (item.deletedAt) continue;
      const d = new Date(item.dueAt);
      const dateKey = getLocalDateKey(d);
      const isTask =
        item.type === 'task' ||
        item.type === 'assignment' ||
        item.type === 'medicine' ||
        item.type === 'registration' ||
        item.type === 'water' ||
        item.type === 'linkedin';
      const mins = d.getHours() * 60 + d.getMinutes();
      const hasTime = item.type === 'event' || item.type === 'workout' || d.getHours() !== 0;

      list.push({
        id: `item-${item.id}`,
        itemId: item.id,
        dateKey,
        title: item.title,
        kind: itemTypeToKind(item.type),
        timeLabel: !isTask && hasTime ? formatTime24(item.dueAt) : undefined,
        sortMinutes: mins,
        isTask,
        done: item.status === 'done',
        sourceLabel:
          item.type === 'workout' || item.type === 'medicine' || item.type === 'water'
            ? 'Routine'
            : item.type === 'registration' || item.type === 'assignment'
              ? 'Events'
              : "Today's list",
        sourceTab:
          item.type === 'workout' || item.type === 'medicine' || item.type === 'water'
            ? 'routine'
            : item.type === 'registration' || item.type === 'assignment'
              ? 'events'
              : 'aaj',
        subtitle: item.location || (item.course ? item.course : undefined),
        draggable: true,
      });
    }

    // Birthdays for visible year & adjacent years
    for (const y of [year - 1, year, year + 1]) {
      for (const b of birthdays) {
        const [mm, dd] = b.date.split('-');
        const dateKey = `${y}-${mm}-${dd}`;
        list.push({
          id: `bday-${b.id}-${y}`,
          dateKey,
          title: `${b.name}'s birthday`,
          kind: 'family',
          sortMinutes: -10,
          isTask: false,
          done: false,
          sourceLabel: 'Family',
          sourceTab: 'family',
          subtitle: `Birthday · ${b.relation}`,
          draggable: false,
        });
      }
    }

    // Indian Festivals
    for (const fest of INDIAN_FESTIVALS_2026_2027) {
      list.push({
        id: `fest-${fest.date}-${fest.name}`,
        dateKey: fest.date,
        title: fest.name,
        kind: 'family',
        sortMinutes: -5,
        isTask: false,
        done: false,
        sourceLabel: 'Family',
        sourceTab: 'family',
        subtitle: fest.kind,
        draggable: false,
      });
    }

    // Trips
    for (const trip of trips) {
      list.push({
        id: `trip-${trip.id}`,
        dateKey: trip.startDate,
        title: `${trip.name} (${trip.destination})`,
        kind: 'trip',
        sortMinutes: -8,
        isTask: false,
        done: false,
        sourceLabel: 'Trips',
        sourceTab: 'trips',
        subtitle: trip.destination,
        draggable: false,
      });
    }

    // Application follow-ups & deadlines
    for (const app of applications) {
      if (app.status === 'closed' || app.status === 'offer') continue;
      if (app.followUpDate) {
        list.push({
          id: `app-fu-${app.id}`,
          dateKey: app.followUpDate,
          title: `Follow up: ${app.title}`,
          kind: 'work',
          sortMinutes: 600,
          isTask: true,
          done: false,
          sourceLabel: 'Events',
          sourceTab: 'events',
          subtitle: app.org,
          draggable: false,
        });
      }
      if (app.deadlineDate && app.deadlineDate !== app.followUpDate) {
        list.push({
          id: `app-dl-${app.id}`,
          dateKey: app.deadlineDate,
          title: `Deadline: ${app.title}`,
          kind: 'money',
          sortMinutes: 1020,
          isTask: true,
          done: false,
          sourceLabel: 'Events',
          sourceTab: 'events',
          subtitle: app.org,
          draggable: false,
        });
      }
    }

    return list;
  }, [items, birthdays, trips, applications, year]);

  // Map by day (filtered by activeKinds)
  const byDayFiltered = useMemo(() => {
    const map = new Map<string, UnifiedEntry[]>();
    for (const entry of allEntries) {
      if (!activeKinds.has(entry.kind)) continue;
      const arr = map.get(entry.dateKey) ?? [];
      arr.push(entry);
      map.set(entry.dateKey, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => a.sortMinutes - b.sortMinutes || a.title.localeCompare(b.title));
    }
    return map;
  }, [allEntries, activeKinds]);

  // Unfiltered counts per kind for the visible month
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const kindCounts = useMemo(() => {
    const counts: Record<CalKind, number> = {
      work: 0,
      me: 0,
      family: 0,
      health: 0,
      money: 0,
      trip: 0,
    };
    for (const entry of allEntries) {
      if (entry.dateKey.startsWith(monthPrefix)) {
        counts[entry.kind]++;
      }
    }
    return counts;
  }, [allEntries, monthPrefix]);

  // "To schedule" tray: incomplete milestone steps + active tasks that are overdue or unscheduled
  const toScheduleChips = useMemo<UnscheduledChip[]>(() => {
    const chips: UnscheduledChip[] = [];
    for (const item of items) {
      if (item.deletedAt || item.status !== 'active') continue;
      const key = getLocalDateKey(new Date(item.dueAt));
      if (key <= todayKey && chips.length < 5) {
        chips.push({
          id: `unsched-item-${item.id}`,
          itemId: item.id,
          title: item.title,
          kind: itemTypeToKind(item.type),
          defaultType: item.type,
        });
      }
    }
    for (const m of milestones) {
      const nextStep = m.steps.find((s) => !s.done);
      if (nextStep && chips.length < 10) {
        const k: CalKind =
          m.category === 'fitness'
            ? 'health'
            : m.category === 'money'
              ? 'money'
              : m.category === 'travel'
                ? 'trip'
                : m.category === 'career' || m.category === 'study'
                  ? 'work'
                  : 'me';
        chips.push({
          id: `unsched-ms-${m.id}-${nextStep.id}`,
          title: nextStep.label,
          kind: k,
          defaultType: 'task',
        });
      }
    }
    return chips;
  }, [items, milestones, todayKey]);

  const monthCells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const weekCells = useMemo(() => buildWeekGrid(selectedKey), [selectedKey]);

  const selectedDateObj = new Date(`${selectedKey}T12:00:00`);
  const selectedWeekday = selectedDateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const selectedFullShort = selectedDateObj.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
  });
  const selectedEntries = byDayFiltered.get(selectedKey) ?? [];
  const selectedSchedule = selectedEntries.filter((e) => !e.isTask);
  const selectedTodos = selectedEntries.filter((e) => e.isTask);
  const todosLeft = selectedTodos.filter((e) => !e.done).length;

  // Coming up: next 8 entries from tomorrow (or today future) onward
  const comingUp = useMemo(() => {
    return allEntries
      .filter((e) => e.dateKey >= todayKey && !e.done && (e.dateKey > todayKey || !e.isTask))
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey) || a.sortMinutes - b.sortMinutes)
      .slice(0, 8);
  }, [allEntries, todayKey]);

  // Month at a glance stats
  const monthAtGlance = useMemo(() => {
    const monthEntries = allEntries.filter((e) => e.dateKey.startsWith(monthPrefix));
    const perDay = new Map<string, number>();
    const busyEves = new Set<string>();
    for (const e of monthEntries) {
      perDay.set(e.dateKey, (perDay.get(e.dateKey) ?? 0) + 1);
      if (e.sortMinutes >= 18 * 60) busyEves.add(e.dateKey);
    }
    let busiestDay = 0;
    let busiestCount = 0;
    for (const [k, count] of perDay.entries()) {
      if (count > busiestCount) {
        busiestCount = count;
        busiestDay = Number(k.slice(8, 10));
      }
    }
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return {
      total: monthEntries.length,
      busiestDay: busiestDay || '—',
      busiestCount,
      freeEves: Math.max(0, daysInMonth - busyEves.size),
    };
  }, [allEntries, monthPrefix, year, month]);

  const handleDropOnDay = (dateKey: string, hour?: number) => {
    setDragHoverKey(null);
    if (!draggingEntry) return;
    if (draggingEntry.kind === 'item') {
      onMoveItemDate(draggingEntry.id, dateKey, hour);
    } else if (draggingEntry.kind === 'chip' && draggingEntry.chip) {
      if (draggingEntry.chip.itemId) {
        onMoveItemDate(draggingEntry.chip.itemId, dateKey, hour);
      } else {
        const hh = String(hour ?? 10).padStart(2, '0');
        onAddItem({
          type: draggingEntry.chip.defaultType,
          title: draggingEntry.chip.title,
          dueAt: new Date(`${dateKey}T${hh}:00:00`).toISOString(),
          repeatRule: 'none',
          priority: 'medium',
        });
      }
    }
    setSelectedKey(dateKey);
    setDraggingEntry(null);
  };

  const handleInlineAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = addTitle.trim();
    if (!title) return;
    const [hh, mm] = addTime === 'all' ? ['10', '00'] : addTime.split(':');
    const due = new Date(`${selectedKey}T${hh}:${mm}:00`);
    const resolvedType: ItemType =
      addMode === 'task'
        ? addCategory === 'event'
          ? 'task'
          : addCategory
        : addCategory;
    onAddItem({
      type: resolvedType,
      title,
      dueAt: due.toISOString(),
      repeatRule: 'none',
      priority: 'medium',
    });
    setAddTitle('');
  };

  const goPrev = () => {
    if (viewMode === 'week') {
      const d = new Date(`${selectedKey}T12:00:00`);
      d.setDate(d.getDate() - 7);
      setSelectedKey(getLocalDateKey(d));
      setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
    } else {
      setCursor(new Date(year, month - 1, 1));
    }
  };

  const goNext = () => {
    if (viewMode === 'week') {
      const d = new Date(`${selectedKey}T12:00:00`);
      d.setDate(d.getDate() + 7);
      setSelectedKey(getLocalDateKey(d));
      setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
    } else {
      setCursor(new Date(year, month + 1, 1));
    }
  };

  const goToday = () => {
    const now = new Date();
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedKey(getLocalDateKey(now));
  };

  const monthTitle =
    viewMode === 'week' && weekCells.length === 7
      ? `${weekCells[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${weekCells[6].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
      : cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const monthUpper = cursor.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
  const WEEK_HOURS = Array.from({ length: 16 }, (_, i) => i + 7); // 07:00 .. 22:00
  const HOUR_HEIGHT = 50;
  const nowObj = new Date();
  const nowMinutes = nowObj.getHours() * 60 + nowObj.getMinutes();
  const nowLineTop = Math.max(0, Math.min(WEEK_HOURS.length * HOUR_HEIGHT, ((nowMinutes - 7 * 60) / 60) * HOUR_HEIGHT));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 pb-8"
    >
      {/* Clean editorial header — matches Day Planner Pro Calendar */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="dl-eyebrow">Calendar</p>
          <h1 className="font-serif-display mt-1 text-[42px] leading-[1.03] tracking-[-0.015em] text-[var(--dl-ink)] sm:text-[54px]">
            Every date, one place.
          </h1>
          <p className="mt-2 max-w-xl text-[14px] text-[var(--dl-ink-2)]">
            Your events, tasks, today&apos;s plan, trips, birthdays and festivals on one calendar.
            Drag things between days, or click anywhere to add.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-1">
            {(['month', 'week'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold capitalize transition-all ${
                  viewMode === m
                    ? 'bg-[#0e1530] text-white shadow-sm dark:bg-[#4560f0]'
                    : 'text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goToday}
            className="h-9 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-4 text-[12.5px] font-semibold text-[var(--dl-ink)] transition-colors hover:bg-[var(--dl-surface-2)]"
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#3451e8] px-4 text-[12.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#2238c2]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Weekly review
          </button>
        </div>
      </header>

      {/* Main Calendar Card */}
      <section className="dl-card p-4 sm:p-6">
        {/* Card header: arrows + serif month + category filter chips */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous period"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] transition-colors hover:bg-[var(--dl-surface-2)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next period"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] transition-colors hover:bg-[var(--dl-surface-2)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <h2 className="font-serif-display text-[28px] leading-none text-[var(--dl-ink)]">
              {monthTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {KIND_ORDER.map((k) => {
              const meta = KIND_META[k];
              const active = activeKinds.has(k);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => toggleKind(k)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all ${
                    active
                      ? `${meta.pillBg} ${meta.pillText}`
                      : 'bg-[var(--dl-surface-2)] text-[var(--dl-ink-3)] opacity-55'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                  <span>{meta.label}</span>
                  <span className="opacity-65">{kindCounts[k]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dashed "To schedule" tray */}
        {toScheduleChips.length > 0 && (
          <div className="mb-4 rounded-2xl border border-dashed border-[var(--dl-line)] bg-[var(--dl-surface-2)]/70 p-3">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-[var(--dl-ink-3)]">
              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-[var(--dl-ink-3)]/60" />
              To schedule · drag onto a day, or tap to add to {selectedWeekday} {selectedFullShort}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {toScheduleChips.map((chip) => {
                const meta = KIND_META[chip.kind];
                return (
                  <button
                    key={chip.id}
                    type="button"
                    draggable
                    onDragStart={() =>
                      setDraggingEntry({ kind: 'chip', id: chip.id, chip })
                    }
                    onDragEnd={() => {
                      setDraggingEntry(null);
                      setDragHoverKey(null);
                    }}
                    onClick={() => {
                      if (chip.itemId) {
                        onMoveItemDate(chip.itemId, selectedKey);
                      } else {
                        onAddItem({
                          type: chip.defaultType,
                          title: chip.title,
                          dueAt: new Date(`${selectedKey}T10:00:00`).toISOString(),
                          repeatRule: 'none',
                          priority: 'medium',
                        });
                      }
                    }}
                    className="inline-flex cursor-grab items-center gap-1.5 rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--dl-ink)] shadow-[0_1px_2px_rgba(14,21,48,0.03)] transition-transform hover:-translate-y-0.5 active:cursor-grabbing"
                  >
                    <GripVertical className="h-3 w-3 text-[var(--dl-ink-3)]" />
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                    <span className="max-w-[190px] truncate">{chip.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Weekday header (MON -> SUN) */}
        {viewMode === 'month' && (
          <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[10.5px] font-semibold tracking-[0.1em] text-[var(--dl-ink-3)]">
            {MON_WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>
        )}

        {/* Month Grid OR Week Grid */}
        {viewMode === 'month' ? (
          <div className="grid grid-cols-7 gap-1.5 overflow-x-auto">
            {monthCells.map(({ date, inMonth }) => {
              const key = getLocalDateKey(date);
              const dayEntries = byDayFiltered.get(key) ?? [];
              const isSelected = key === selectedKey;
              const isToday = key === todayKey;
              const isDragOver = dragHoverKey === key;
              const visible = dayEntries.slice(0, 3);
              const overflow = dayEntries.length - visible.length;

              return (
                <div
                  key={key}
                  onClick={() => setSelectedKey(key)}
                  onDoubleClick={() =>
                    onAddOnDate(new Date(`${key}T10:00:00`).toISOString())
                  }
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragHoverKey !== key) setDragHoverKey(key);
                  }}
                  onDragLeave={() => {
                    if (dragHoverKey === key) setDragHoverKey(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnDay(key);
                  }}
                  className={`group flex min-h-[88px] cursor-pointer flex-col rounded-[14px] border p-1.5 transition-all sm:min-h-[112px] sm:p-2 ${
                    isDragOver
                      ? 'border-dashed border-[#3451e8] bg-[#e8ecff]/70 dark:bg-[#222c58]/60'
                      : isSelected
                        ? 'border-[#3451e8] bg-[var(--dl-surface)] ring-1 ring-[#3451e8]'
                        : 'border-[var(--dl-line)] bg-[var(--dl-surface)] hover:border-[#cfd5e6] dark:hover:border-white/20'
                  } ${!inMonth ? 'opacity-45' : ''}`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-semibold tabular-nums ${
                        isToday
                          ? 'bg-[#3451e8] text-white'
                          : isSelected
                            ? 'text-[#3451e8] dark:text-[#9cb0ff]'
                            : 'text-[var(--dl-ink-2)]'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddOnDate(new Date(`${key}T10:00:00`).toISOString());
                      }}
                      aria-label={`Add on ${key}`}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[#3451e8] opacity-0 transition-opacity hover:bg-[#e8ecff] group-hover:opacity-100 dark:hover:bg-[#222c58]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col gap-1">
                    {visible.map((entry) => {
                      const meta = KIND_META[entry.kind];
                      return (
                        <div
                          key={entry.id}
                          draggable={entry.draggable}
                          onDragStart={(e) => {
                            if (!entry.itemId) return;
                            e.stopPropagation();
                            setDraggingEntry({ kind: 'item', id: entry.itemId });
                          }}
                          onDragEnd={() => {
                            setDraggingEntry(null);
                            setDragHoverKey(null);
                          }}
                          className={`flex items-center gap-1 rounded-[6px] px-1.5 py-[3px] text-[10.5px] font-medium leading-tight ${meta.pillBg} ${meta.pillText} ${
                            entry.draggable ? 'cursor-grab active:cursor-grabbing' : ''
                          } ${entry.done ? 'line-through opacity-60' : ''}`}
                          title={entry.title}
                        >
                          {entry.isTask && (
                            <span
                              className={`inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-[3px] border ${
                                entry.done
                                  ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                                  : 'border-current/50'
                              }`}
                            >
                              {entry.done && <Check className="h-2 w-2 stroke-[3]" />}
                            </span>
                          )}
                          <span className="truncate">
                            {entry.timeLabel ? `${entry.timeLabel} ` : ''}
                            {entry.title}
                          </span>
                        </div>
                      );
                    })}
                    {overflow > 0 && (
                      <span className="px-1 text-[10px] font-semibold text-[var(--dl-ink-3)]">
                        +{overflow} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <div className="min-w-[760px]">
              {/* Day Column Headers */}
              <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-1.5 pb-2">
                <div />
                {weekCells.map((date, idx) => {
                  const key = getLocalDateKey(date);
                  const isToday = key === todayKey;
                  const isSelected = key === selectedKey;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedKey(key)}
                      className={`flex flex-col items-center rounded-xl py-2 transition-colors ${
                        isToday
                          ? 'bg-[#e8ecff] dark:bg-[#222c58]'
                          : isSelected
                            ? 'bg-[var(--dl-surface-2)]'
                            : 'hover:bg-[var(--dl-surface-2)]'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-semibold tracking-[0.1em] ${
                          isToday ? 'text-[#3451e8] dark:text-[#9cb0ff]' : 'text-[var(--dl-ink-3)]'
                        }`}
                      >
                        {MON_WEEKDAYS[idx]}
                      </span>
                      <span
                        className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-bold tabular-nums ${
                          isToday
                            ? 'bg-[#3451e8] text-white'
                            : 'text-[var(--dl-ink)]'
                        }`}
                      >
                        {date.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* ALL DAY row */}
              <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-1.5 border-b border-[var(--dl-line)] pb-3">
                <div className="pr-2 pt-1.5 text-right text-[9.5px] font-semibold tracking-[0.06em] text-[var(--dl-ink-3)]">
                  ALL DAY
                </div>
                {weekCells.map((date) => {
                  const key = getLocalDateKey(date);
                  const isToday = key === todayKey;
                  const allDayEntries = (byDayFiltered.get(key) ?? []).filter(
                    (e) => e.isTask || !e.timeLabel,
                  );
                  return (
                    <div
                      key={key}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragHoverKey !== `all-${key}`) setDragHoverKey(`all-${key}`);
                      }}
                      onDragLeave={() => {
                        if (dragHoverKey === `all-${key}`) setDragHoverKey(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDropOnDay(key);
                      }}
                      className={`flex min-h-[72px] flex-col gap-1 rounded-xl p-1.5 transition-colors ${
                        dragHoverKey === `all-${key}`
                          ? 'bg-[#e8ecff]/80 ring-1 ring-dashed ring-[#3451e8]'
                          : isToday
                            ? 'bg-[#eef1ff]/80 dark:bg-[#192244]/50'
                            : 'bg-[var(--dl-surface-2)]/70'
                      }`}
                    >
                      {allDayEntries.slice(0, 6).map((entry) => {
                        const meta = KIND_META[entry.kind];
                        return (
                          <div
                            key={entry.id}
                            draggable={entry.draggable}
                            onDragStart={(e) => {
                              if (!entry.itemId) return;
                              e.stopPropagation();
                              setDraggingEntry({ kind: 'item', id: entry.itemId });
                            }}
                            className={`flex items-center gap-1 rounded-[5px] px-1.5 py-[2.5px] text-[10.5px] font-medium leading-tight ${meta.pillBg} ${meta.pillText} ${
                              entry.draggable ? 'cursor-grab' : ''
                            } ${entry.done ? 'line-through opacity-60' : ''}`}
                            title={entry.title}
                          >
                            {entry.isTask && (
                              <span
                                className={`inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-[3px] border ${
                                  entry.done
                                    ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                                    : 'border-current/50'
                                }`}
                              >
                                {entry.done && <Check className="h-2 w-2 stroke-[3]" />}
                              </span>
                            )}
                            <span className="truncate">{entry.title}</span>
                          </div>
                        );
                      })}
                      {allDayEntries.length > 6 && (
                        <span className="px-1 text-[10px] font-semibold text-[var(--dl-ink-3)]">
                          +{allDayEntries.length - 6} more
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Hourly Time Grid (07:00 -> 22:00) */}
              <div className="relative mt-1 grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-1.5">
                {/* Left Time Gutter */}
                <div className="relative" style={{ height: WEEK_HOURS.length * HOUR_HEIGHT }}>
                  {WEEK_HOURS.map((hr, idx) => (
                    <div
                      key={hr}
                      style={{ top: idx * HOUR_HEIGHT - 7 }}
                      className="absolute right-2 text-[10px] font-medium tabular-nums text-[var(--dl-ink-3)]"
                    >
                      {String(hr).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>

                {/* 7 Day Hourly Columns */}
                {weekCells.map((date) => {
                  const key = getLocalDateKey(date);
                  const isToday = key === todayKey;
                  const timedEntries = (byDayFiltered.get(key) ?? []).filter(
                    (e) => !e.isTask && Boolean(e.timeLabel),
                  );

                  return (
                    <div
                      key={key}
                      style={{ height: WEEK_HOURS.length * HOUR_HEIGHT }}
                      className={`relative rounded-xl ${
                        isToday ? 'bg-[#f1f4ff]/75 dark:bg-[#192244]/40' : ''
                      }`}
                    >
                      {/* Clickable & droppable hour slots */}
                      {WEEK_HOURS.map((hr, idx) => {
                        const slotKey = `${key}-${hr}`;
                        const isOver = dragHoverKey === slotKey;
                        return (
                          <div
                            key={hr}
                            style={{ top: idx * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                            onClick={() => {
                              setSelectedKey(key);
                              onAddOnDate(
                                new Date(`${key}T${String(hr).padStart(2, '0')}:00:00`).toISOString(),
                              );
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (dragHoverKey !== slotKey) setDragHoverKey(slotKey);
                            }}
                            onDragLeave={() => {
                              if (dragHoverKey === slotKey) setDragHoverKey(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              handleDropOnDay(key, hr);
                            }}
                            className={`absolute right-0 left-0 cursor-pointer border-t border-[var(--dl-line)]/80 transition-colors ${
                              isOver
                                ? 'bg-[#e8ecff]/80 ring-1 ring-inset ring-dashed ring-[#3451e8]'
                                : 'hover:bg-[#e8ecff]/30 dark:hover:bg-white/[0.03]'
                            }`}
                          />
                        );
                      })}

                      {/* Current time red line inside Today column */}
                      {isToday && nowMinutes >= 7 * 60 && nowMinutes <= 23 * 60 && (
                        <div
                          style={{ top: nowLineTop }}
                          className="pointer-events-none absolute right-0 left-0 z-20 flex items-center"
                        >
                          <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-[#e5486a] shadow-sm" />
                          <span className="h-[2px] flex-1 bg-[#e5486a]" />
                        </div>
                      )}

                      {/* Positioned timed events */}
                      {timedEntries.map((entry) => {
                        const meta = KIND_META[entry.kind];
                        const clampedStart = Math.max(7 * 60, Math.min(22 * 60, entry.sortMinutes));
                        const top = ((clampedStart - 7 * 60) / 60) * HOUR_HEIGHT;
                        const height = Math.max(36, HOUR_HEIGHT * 0.92);
                        return (
                          <div
                            key={entry.id}
                            draggable={entry.draggable}
                            onDragStart={(e) => {
                              if (!entry.itemId) return;
                              e.stopPropagation();
                              setDraggingEntry({ kind: 'item', id: entry.itemId });
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedKey(key);
                            }}
                            style={{ top: top + 2, height }}
                            className={`absolute right-1 left-1 z-10 overflow-hidden rounded-lg border-l-[3px] px-2 py-1 text-[11px] shadow-[0_1px_2px_rgba(14,21,48,0.06)] transition-transform hover:scale-[1.01] ${meta.pillBg} ${meta.pillText} ${
                              entry.draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                            }`}
                          >
                            <p className="truncate font-semibold leading-tight">{entry.title}</p>
                            <p className="text-[10px] opacity-80">{entry.timeLabel}</p>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <p className="mt-3 text-[11.5px] text-[var(--dl-ink-3)]">
          {viewMode === 'week'
            ? 'Drag to move · click an empty slot to add'
            : 'Drag your events to another day · double-click a day, or its +, to add'}
        </p>
      </section>

      {/* Bottom 2-column detail section — matches Day Planner Pro image 3 */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left wide card: Selected Day Schedule & To Do */}
        <section className="dl-card flex min-h-[420px] flex-col p-5 sm:p-6 lg:col-span-7">
          <div className="mb-6 flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8ecff] text-[#3451e8] dark:bg-[#222c58] dark:text-[#9cb0ff]">
              <CalendarIcon className="h-[18px] w-[18px]" />
            </span>
            <div>
              <h2 className="font-serif-display text-[28px] leading-none text-[var(--dl-ink)]">
                {selectedWeekday}
              </h2>
              <p className="mt-1 text-[12.5px] text-[var(--dl-ink-3)]">
                {selectedFullShort} · {selectedEntries.length}{' '}
                {selectedEntries.length === 1 ? 'thing' : 'things'}
                {selectedSchedule.length > 0 ? ` · ${selectedSchedule.length} scheduled` : ''}
              </p>
            </div>
          </div>

          {selectedEntries.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <p className="font-serif-display text-[22px] text-[var(--dl-ink)]">
                Wide open day
              </p>
              <p className="mt-1 text-[13px] text-[var(--dl-ink-3)]">
                Use &ldquo;Add to {selectedWeekday}&rdquo; on the right or drag an item onto this
                date.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {selectedSchedule.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="dl-eyebrow">Schedule</span>
                    <span className="text-[11px] font-semibold text-[var(--dl-ink-3)]">
                      {selectedSchedule.length}
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--dl-line)]">
                    {selectedSchedule.map((entry) => {
                      const meta = KIND_META[entry.kind];
                      return (
                        <div key={entry.id} className="flex items-start gap-3 py-3">
                          <span className="w-12 shrink-0 pt-0.5 text-[11.5px] font-semibold tabular-nums text-[var(--dl-ink-3)]">
                            {entry.timeLabel || 'All day'}
                          </span>
                          <span className={`mt-0.5 h-9 w-[3px] shrink-0 rounded-full ${meta.bar}`} />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13.5px] font-semibold text-[var(--dl-ink)]">
                              {entry.title}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--dl-ink-3)]">
                              {entry.subtitle && <span>{entry.subtitle} ·</span>}
                              <button
                                type="button"
                                onClick={() => onNavigate(entry.sourceTab)}
                                className="inline-flex items-center gap-0.5 font-medium text-[#3451e8] hover:underline dark:text-[#9cb0ff]"
                              >
                                {entry.sourceLabel}
                                <ArrowUpRight className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedTodos.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="dl-eyebrow">To do</span>
                    <span className="text-[11px] font-semibold text-[var(--dl-ink-3)]">
                      {todosLeft} left
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--dl-line)]">
                    {selectedTodos.map((entry) => {
                      const meta = KIND_META[entry.kind];
                      return (
                        <div key={entry.id} className="flex items-start gap-3 py-3">
                          <span className={`mt-1 h-8 w-[3px] shrink-0 rounded-full ${meta.bar}`} />
                          <button
                            type="button"
                            disabled={!entry.itemId}
                            onClick={() => entry.itemId && onDone(entry.itemId)}
                            aria-label={`Toggle ${entry.title}`}
                            className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                              entry.done
                                ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                                : 'border-[#cfd5e6] bg-[var(--dl-surface)] hover:border-[#3451e8] dark:border-white/25'
                            }`}
                          >
                            {entry.done && <Check className="h-3 w-3 stroke-[3]" />}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-[13.5px] font-semibold ${
                                entry.done
                                  ? 'text-[var(--dl-ink-3)] line-through'
                                  : 'text-[var(--dl-ink)]'
                              }`}
                            >
                              {entry.title}
                            </p>
                            <button
                              type="button"
                              onClick={() => onNavigate(entry.sourceTab)}
                              className="mt-0.5 inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#3451e8] hover:underline dark:text-[#9cb0ff]"
                            >
                              {entry.subtitle ? `${entry.subtitle} · ` : ''}
                              {entry.sourceLabel}
                              <ArrowUpRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right column: Add to day + Coming up */}
        <div className="space-y-5 lg:col-span-5">
          {/* Add to <selected day> card */}
          <section className="dl-card p-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#efeaff] text-[#7c5cff] dark:bg-[#2a2453] dark:text-[#b6a3ff]">
                <Plus className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[22px] leading-none text-[var(--dl-ink)]">
                  Add to {selectedWeekday} {selectedFullShort}
                </h2>
                <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">
                  Pick a day above · press ⌘K to add from anywhere
                </p>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-1">
              {(['event', 'task'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setAddMode(m);
                    setAddCategory(m === 'event' ? 'event' : 'task');
                  }}
                  className={`rounded-full py-1.5 text-[12px] font-semibold capitalize transition-all ${
                    addMode === m
                      ? 'bg-[var(--dl-surface)] text-[var(--dl-ink)] shadow-sm'
                      : 'text-[var(--dl-ink-3)] hover:text-[var(--dl-ink)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <form onSubmit={handleInlineAdd} className="space-y-2.5">
              <input
                type="text"
                value={addTitle}
                onChange={(e) => setAddTitle(e.target.value)}
                placeholder={`Add to ${selectedWeekday} ${selectedFullShort}…`}
                className="h-10 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-[13px] text-[var(--dl-ink)] outline-none transition-colors placeholder:text-[var(--dl-ink-3)] focus:border-[#3451e8]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={addCategory}
                  onChange={(e) => setAddCategory(e.target.value as ItemType)}
                  className="h-9 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-[12.5px] font-medium text-[var(--dl-ink)] outline-none focus:border-[#3451e8]"
                >
                  <option value="event">Event</option>
                  <option value="task">Task</option>
                  <option value="assignment">Assignment</option>
                  <option value="registration">Registration</option>
                  <option value="workout">Workout</option>
                  <option value="medicine">Medicine</option>
                </select>
                <select
                  value={addTime}
                  onChange={(e) => setAddTime(e.target.value)}
                  className="h-9 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-[12.5px] font-medium text-[var(--dl-ink)] outline-none focus:border-[#3451e8]"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={!addTitle.trim()}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#3451e8] text-[13px] font-semibold text-white transition-all hover:bg-[#2238c2] disabled:bg-[#8da0f5] disabled:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add {addMode}
              </button>
            </form>
          </section>

          {/* Coming up card */}
          <section className="dl-card p-5">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#ffe8ee] text-[#e5486a] dark:bg-[#3a1f30] dark:text-[#ff7390]">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[22px] leading-none text-[var(--dl-ink)]">
                  Coming up
                </h2>
                <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">
                  The next eight, from every page
                </p>
              </div>
            </div>

            <div className="divide-y divide-[var(--dl-line)]">
              {comingUp.map((entry) => {
                const meta = KIND_META[entry.kind];
                const d = new Date(`${entry.dateKey}T12:00:00`);
                const mon = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                const day = d.getDate();
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setSelectedKey(entry.dateKey);
                      setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
                    }}
                    className="flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:opacity-85"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl leading-none ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      <span className="text-[9px] font-bold tracking-wider">{mon}</span>
                      <span className="mt-0.5 text-[14px] font-bold tabular-nums">{day}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[var(--dl-ink)]">
                        {entry.title}
                      </p>
                      <p className="truncate text-[11px] text-[var(--dl-ink-3)]">
                        {entry.timeLabel || 'All day'} · {entry.subtitle || entry.sourceLabel}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--dl-surface-2)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dl-ink-2)]">
                      {relDaysLabel(entry.dateKey, todayKey)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* MONTH AT A GLANCE */}
            <div className="mt-5 border-t border-[var(--dl-line)] pt-4">
              <p className="dl-eyebrow mb-2.5">{monthUpper} AT A GLANCE</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[var(--dl-surface-2)] p-2.5">
                  <p className="flex items-center gap-1 text-[10.5px] font-semibold text-[var(--dl-ink-3)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3451e8]" />
                    Events
                  </p>
                  <p className="font-serif-display mt-1 text-[26px] leading-none text-[var(--dl-ink)]">
                    {monthAtGlance.total}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--dl-surface-2)] p-2.5">
                  <p className="flex items-center gap-1 text-[10.5px] font-semibold text-[var(--dl-ink-3)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e5486a]" />
                    Busiest
                  </p>
                  <p className="font-serif-display mt-1 text-[26px] leading-none text-[var(--dl-ink)]">
                    {monthAtGlance.busiestDay}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--dl-ink-3)]">
                    {monthAtGlance.busiestCount} things
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--dl-surface-2)] p-2.5">
                  <p className="flex items-center gap-1 text-[10.5px] font-semibold text-[var(--dl-ink-3)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0e9f6e]" />
                    Free eves
                  </p>
                  <p className="font-serif-display mt-1 text-[26px] leading-none text-[var(--dl-ink)]">
                    {monthAtGlance.freeEves}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
