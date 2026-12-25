import { useEffect, useState } from 'react';
import {
  BellRing,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Pause,
  Plane,
  Play,
  RotateCcw,
  Star,
  Ticket,
  Timer,
  Trash2,
  Droplets,
  BookOpen,
} from 'lucide-react';
import { FlameIcon } from '../FlameIcon';
import type { PlanKaroData, PlannerItem, TabKey } from '../../types';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function TodaysListCard({
  items,
  onAddQuickTask,
  onUpdateItemNote,
  onAddItemStep,
  onToggleItemStep,
  onDone,
  onDelete,
}: {
  items: PlannerItem[];
  onAddQuickTask: (title: string) => void;
  onUpdateItemNote: (id: string, note: string) => void;
  onAddItemStep: (id: string, text: string) => void;
  onToggleItemStep: (itemId: string, stepId: string) => void;
  onDone: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [text, setText] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [stepDraft, setStepDraft] = useState<Record<string, string>>({});
  const [starred, setStarred] = useState<string[]>(() => items.slice(0, 3).map((i) => i.id));
  const active = items.filter((i) => !i.deletedAt && i.status === 'active');
  const doneCount = items.filter((i) => !i.deletedAt && i.status === 'done').length;
  const total = active.length + doneCount;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const topThree = active.filter((i) => starred.includes(i.id)).slice(0, 3);
  const later = active.filter((i) => !topThree.some((t) => t.id === i.id)).slice(0, 4);

  const toggleStar = (id: string) => {
    setStarred((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddQuickTask(text.trim());
    setText('');
  };

  const renderRow = (item: PlannerItem, isTop: boolean) => {
    const isOpen = expandedId === item.id;
    const steps = item.steps ?? [];
    const doneSteps = steps.filter((s) => s.done).length;
    return (
      <div key={item.id} className="py-1.5">
        <div className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#f7f8fc] dark:hover:bg-white/[0.04]">
          <button
            type="button"
            onClick={() => onDone(item.id)}
            aria-label="Complete task"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border border-[#cfd5e6] transition-colors hover:border-[#0e9f6e] hover:bg-[#e0f6ec] dark:border-white/25"
          />
          <button
            type="button"
            onClick={() => setExpandedId(isOpen ? null : item.id)}
            className="min-w-0 flex-1 text-left"
          >
            <p className="truncate text-[13.5px] font-medium">{item.title}</p>
            <p className="text-[11px] capitalize pk-text-muted">
              {item.type}
              {item.course ? ` · ${item.course}` : ''}
              {steps.length > 0 ? ` · ${doneSteps}/${steps.length} steps` : ''}
              {item.notes ? ' · note' : ''}
            </p>
          </button>
          <button
            type="button"
            onClick={() => toggleStar(item.id)}
            aria-label="Toggle star"
            className={isTop ? 'text-[#d48a00]' : 'text-[#cfd5e6] hover:text-[#d48a00]'}
          >
            <Star className="h-4 w-4" fill={isTop ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => setExpandedId(isOpen ? null : item.id)}
            aria-label="Expand task"
            className="pk-text-muted hover:text-[#3451e8]"
          >
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label="Delete"
            className="opacity-0 transition-opacity group-hover:opacity-100 pk-text-muted hover:text-[#e5486a]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Expandable Note + Checklist Drawer (exact match to screenshot) */}
        {isOpen && (
          <div className="ml-8 mr-2 mt-1.5 space-y-2.5 rounded-2xl border border-[#e4e7f1] bg-[#f7f8fc] p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <textarea
              rows={2}
              placeholder="Add a note…"
              value={item.notes ?? ''}
              onChange={(e) => onUpdateItemNote(item.id, e.target.value)}
              className="w-full resize-none rounded-xl border border-[#e4e7f1] bg-white px-3 py-2 text-xs outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-[#13192e]"
            />

            {steps.length > 0 && (
              <div className="space-y-1">
                {steps.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onToggleItemStep(item.id, st.id)}
                    className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left text-xs hover:bg-white/70 dark:hover:bg-white/[0.05]"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        st.done
                          ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                          : 'border-[#cfd5e6] bg-white dark:bg-transparent'
                      }`}
                    >
                      {st.done && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className={st.done ? 'line-through opacity-60' : ''}>{st.text}</span>
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const v = (stepDraft[item.id] ?? '').trim();
                if (!v) return;
                onAddItemStep(item.id, v);
                setStepDraft((p) => ({ ...p, [item.id]: '' }));
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Add a step…"
                value={stepDraft[item.id] ?? ''}
                onChange={(e) => setStepDraft((p) => ({ ...p, [item.id]: e.target.value }))}
                className="h-9 flex-1 rounded-full border border-[#e4e7f1] bg-white px-3.5 text-xs outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-[#13192e]"
              />
              <button
                type="submit"
                className="h-9 rounded-full border border-[#e4e7f1] bg-white px-3.5 text-xs font-semibold hover:border-[#3451e8] hover:text-[#3451e8] dark:border-white/15 dark:bg-[#13192e]"
              >
                Add
              </button>
            </form>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="dl-card h-full space-y-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
            <CheckSquare className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-serif-display text-[24px] leading-none">Today&apos;s list</h2>
            <p className="mt-1 text-xs pk-text-muted">
              {doneCount} of {total} done · star to pin to Top Three
            </p>
          </div>
        </div>
        <span className="text-sm font-bold text-[#7c5cff] tabular-nums">{pct}%</span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-[#eef0f6] dark:bg-white/10">
        <div
          className="h-full rounded-full bg-[#7c5cff] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          placeholder="Add a task and press Enter…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-10 flex-1 rounded-full border border-[#e4e7f1] bg-[#f7f8fc] px-4 text-xs outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
        />
        <button
          type="submit"
          className="h-10 rounded-full bg-[#3451e8] px-5 text-xs font-semibold text-white hover:bg-[#2238c2]"
        >
          Add
        </button>
      </form>

      {topThree.length > 0 && (
        <div>
          <p className="dl-eyebrow mb-1.5">Top three</p>
          <div className="divide-y divide-[#eef0f6] dark:divide-white/[0.06]">
            {topThree.map((i) => renderRow(i, true))}
          </div>
        </div>
      )}

      {later.length > 0 && (
        <div>
          <p className="dl-eyebrow mb-1.5">Later today</p>
          <div className="divide-y divide-[#eef0f6] dark:divide-white/[0.06]">
            {later.map((i) => renderRow(i, false))}
          </div>
        </div>
      )}
    </section>
  );
}

export function FocusTimerCard({ items }: { items: PlannerItem[] }) {
  const [mode, setMode] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(2);
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setCompletedSessions((c) => Math.min(6, c + 1));
          return mode * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, mode]);

  const switchMode = (m: 25 | 50) => {
    setMode(m);
    setRunning(false);
    setSecondsLeft(m * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = 1 - secondsLeft / (mode * 60);

  return (
    <section className="dl-card flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f6ec] text-[#0e9f6e]">
          <Timer className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-serif-display text-[24px] leading-none">Focus timer</h2>
          <p className="mt-1 text-xs pk-text-muted">
            {completedSessions} of 6 sessions · {completedSessions * 25}m today
          </p>
        </div>
      </div>

      {/* Segmented pill toggle */}
      <div className="grid grid-cols-2 rounded-full bg-[#f2f4fa] p-1 dark:bg-white/[0.06]">
        {([25, 50] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`h-9 rounded-full text-xs font-semibold transition-all ${
              mode === m ? 'bg-white text-[#0e1530] shadow-sm dark:bg-[#19213c] dark:text-white' : 'pk-text-muted'
            }`}
          >
            {m === 25 ? '25 min sprint' : '50 min deep'}
          </button>
        ))}
      </div>

      {/* Centered circular tick dial */}
      <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          {Array.from({ length: 36 }, (_, i) => {
            const angle = (i / 36) * 2 * Math.PI;
            const x1 = 80 + 68 * Math.cos(angle);
            const y1 = 80 + 68 * Math.sin(angle);
            const x2 = 80 + 75 * Math.cos(angle);
            const y2 = 80 + 75 * Math.sin(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i / 36 <= progress ? '#0e9f6e' : 'rgba(138,145,171,0.28)'}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            );
          })}
          <circle cx="80" cy="80" r="56" fill="none" stroke="rgba(138,145,171,0.16)" strokeWidth="6" />
          <circle
            cx="80"
            cy="80"
            r="56"
            fill="none"
            stroke="#0e9f6e"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${progress * 2 * Math.PI * 56} ${2 * Math.PI * 56}`}
          />
        </svg>
        <div className="absolute flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0e9f6e]">
            {running ? 'Focusing' : 'Ready'}
          </span>
          <span className="font-serif-display text-[38px] leading-none tabular-nums">
            {mins}:{secs}
          </span>
          <span className="text-[11px] pk-text-muted">of {mode} min</span>
        </div>
      </div>

      {/* Working on dropdown */}
      <div>
        <p className="dl-eyebrow mb-1.5">Working on</p>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="h-10 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] px-3 text-xs font-medium outline-none dark:border-white/10 dark:bg-white/[0.05]"
        >
          {items.length === 0 && <option value="">Deep focus block</option>}
          {items.slice(0, 8).map((i) => (
            <option key={i.id} value={i.id}>
              {i.title}
            </option>
          ))}
        </select>
      </div>

      {/* 6-segment session bar */}
      <div className="grid grid-cols-6 gap-1.5">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full ${
              i < completedSessions ? 'bg-[#0e9f6e]' : 'bg-[#eef0f6] dark:bg-white/10'
            }`}
          />
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#0e9f6e] text-sm font-semibold text-white shadow-sm hover:bg-[#0b8a5e]"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? 'Pause session' : 'Start session'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(mode * 60);
          }}
          aria-label="Reset timer"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e4e7f1] bg-white text-[#4a5272] hover:bg-[#f7f8fc] dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}

export function NeedsAttentionCard({
  data,
  onNavigate,
  onAddWater,
  onToggleRegistration,
}: {
  data: PlanKaroData;
  onNavigate: (tab: TabKey) => void;
  onAddWater: (liters: number) => void;
  onToggleRegistration: (id: string) => void;
}) {
  const rows: {
    id: string;
    title: string;
    sub: string;
    actionLabel: string;
    tone: string;
    bg: string;
    Icon: typeof BellRing;
    onAction: () => void;
  }[] = [];

  if (data.water.todayLiters < data.water.dailyGoalL) {
    rows.push({
      id: 'water-nudge',
      title: `Drink ${(data.water.dailyGoalL - data.water.todayLiters).toFixed(1)}L more water`,
      sub: '1L bottle goal',
      actionLabel: '+1L',
      tone: '#1d8fe1',
      bg: '#e3f1ff',
      Icon: Droplets,
      onAction: () => onAddWater(1),
    });
  }

  for (const item of data.items.filter(
    (i) => !i.deletedAt && i.status === 'active' && i.type === 'registration' && !i.registrationDone,
  )) {
    rows.push({
      id: `reg-${item.id}`,
      title: item.title,
      sub: 'Registration pending',
      actionLabel: 'Registered',
      tone: '#d48a00',
      bg: '#fff3d1',
      Icon: Ticket,
      onAction: () => onToggleRegistration(item.id),
    });
  }

  for (const trip of data.trips.slice(0, 1)) {
    const left = trip.packing.filter((p) => !p.packed).length;
    if (left > 0) {
      rows.push({
        id: `trip-${trip.id}`,
        title: `${trip.name}: ${left} to pack`,
        sub: trip.destination,
        actionLabel: 'Open',
        tone: '#e5486a',
        bg: '#ffe8ee',
        Icon: Plane,
        onAction: () => onNavigate('trips'),
      });
    }
  }

  if (data.journal.length < 3) {
    rows.push({
      id: 'journal-nudge',
      title: 'Write a quick journal reflection',
      sub: '3 good things today',
      actionLabel: 'Write',
      tone: '#7c5cff',
      bg: '#efeaff',
      Icon: BookOpen,
      onAction: () => onNavigate('journal'),
    });
  }

  return (
    <section className="dl-card h-full space-y-3 p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffe8ee] text-[#e5486a]">
            <BellRing className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-serif-display text-[24px] leading-none">Needs attention</h2>
            <p className="mt-1 text-xs pk-text-muted">
              Pulled live from Hydration, Events, Trips &amp; Journal
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#f2f4fa] px-2.5 py-0.5 text-xs font-semibold pk-text-secondary dark:bg-white/10">
          {rows.length}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="py-4 text-center text-xs pk-text-muted">Nothing needs attention right now.</p>
      ) : (
        <div className="divide-y divide-[#eef0f6] dark:divide-white/[0.06]">
          {rows.map((r) => (
            <div key={r.id} className="flex items-center gap-3 py-3">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                style={{ backgroundColor: r.bg, color: r.tone }}
              >
                <r.Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium">{r.title}</p>
                <p className="text-[11px] pk-text-muted">{r.sub}</p>
              </div>
              <button
                type="button"
                onClick={r.onAction}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-[#e4e7f1] bg-white px-3 text-xs font-semibold hover:border-[#3451e8] hover:text-[#3451e8] dark:border-white/15 dark:bg-white/[0.05]"
              >
                <Check className="h-3 w-3" />
                {r.actionLabel}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function HabitsBoardCard({ data }: { data: PlanKaroData }) {
  const [habits, setHabits] = useState(() => {
    const waterDone = data.water.todayLiters >= data.water.dailyGoalL;
    const stepsDone = data.fitness.todaySteps >= data.fitness.stepGoal;
    const runDone = data.fitness.runs.length > 0;
    const journalDone = data.journal.length > 0;
    return [
      { id: 'h1', name: 'Water 3L', streak: 12, color: '#1d8fe1', soft: '#e3f1ff', done: waterDone, week: [true, true, true, waterDone, false, false, false] },
      { id: 'h2', name: 'Walk 10k', streak: 4, color: '#0e9f6e', soft: '#e0f6ec', done: stepsDone, week: [true, true, false, stepsDone, false, false, false] },
      { id: 'h3', name: 'Run / Lift', streak: 3, color: '#3451e8', soft: '#e8ecff', done: runDone, week: [true, false, true, runDone, false, false, false] },
      { id: 'h4', name: 'Study', streak: 2, color: '#7c5cff', soft: '#efeaff', done: false, week: [true, false, true, false, false, false, false] },
      { id: 'h5', name: 'Journal', streak: 5, color: '#e5486a', soft: '#ffe8ee', done: journalDone, week: [true, true, true, journalDone, false, false, false] },
      { id: 'h6', name: 'Sleep by 11', streak: 1, color: '#d48a00', soft: '#fff3d1', done: false, week: [false, true, false, false, false, false, false] },
    ];
  });

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const nextDone = !h.done;
        const nextWeek = [...h.week];
        nextWeek[3] = nextDone;
        return { ...h, done: nextDone, streak: nextDone ? h.streak + 1 : Math.max(0, h.streak - 1), week: nextWeek };
      }),
    );
  };

  const doneCount = habits.filter((h) => h.done).length;

  return (
    <section className="dl-card h-full space-y-4 p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffe8ee]">
            <FlameIcon size={20} active />
          </span>
          <div>
            <h2 className="font-serif-display text-[24px] leading-none">Habits</h2>
            <p className="mt-1 text-xs pk-text-muted">
              {doneCount} of {habits.length} done today · tap a habit to tick it
            </p>
          </div>
        </div>
        <span className="font-serif-display text-2xl tabular-nums">
          {doneCount}/{habits.length}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {habits.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => toggleHabit(h.id)}
            style={h.done ? { backgroundColor: h.soft, borderColor: `${h.color}33` } : undefined}
            className={`rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 ${
              h.done ? '' : 'border-[#e4e7f1] bg-[#f7f8fc]/70 dark:border-white/10 dark:bg-white/[0.04]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-[6px] border"
                  style={
                    h.done
                      ? { backgroundColor: h.color, borderColor: h.color, color: '#fff' }
                      : { borderColor: '#cfd5e6' }
                  }
                >
                  {h.done && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                {h.name}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: h.color }}>
                <FlameIcon size={15} active={h.streak > 0} />
                {h.streak}d
              </span>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1">
              {DAY_LETTERS.map((l, idx) => (
                <span
                  key={idx}
                  className="flex h-5 items-center justify-center rounded-md text-[10px] font-bold"
                  style={
                    h.week[idx]
                      ? { backgroundColor: h.color, color: '#fff' }
                      : { backgroundColor: 'rgba(138,145,171,0.14)', color: 'var(--dl-ink-3)' }
                  }
                >
                  {l}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
