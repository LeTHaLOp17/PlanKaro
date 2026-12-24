import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  ExternalLink,
  Plus,
  RotateCcw,
  Send,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { ItemCard } from './components/ItemCard';
import { QuickAddSheet } from './components/QuickAddSheet';
import { SettingsModal } from './components/SettingsModal';
import { LINKEDIN_STAGE_META } from './lib/meta';
import { getLocalDateKey, getNextOccurrence, groupItemsByBucket } from './lib/schedule';
import { loadData, saveData } from './lib/storage';
import type {
  AppSettings,
  CaptureItem,
  ItemType,
  LinkedInStage,
  PlanKaroData,
  PlannerItem,
  TabKey,
} from './types';

const STAGE_ORDER: LinkedInStage[] = ['idea', 'draft', 'scheduled', 'posted'];

export default function App() {
  const [data, setData] = useState<PlanKaroData>(() => loadData());
  const [tab, setTab] = useState<TabKey>('aaj');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<ItemType>('task');
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddNotes, setQuickAddNotes] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [captureText, setCaptureText] = useState('');
  const [captureUrl, setCaptureUrl] = useState('');
  const [undoState, setUndoState] = useState<{ label: string; prev: PlanKaroData } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveData(data);
  }, [data]);

  // Apply light/dark/system theme
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const dark =
        data.settings.theme === 'dark' || (data.settings.theme === 'system' && mq.matches);
      root.classList.toggle('dark', dark);
    };

    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [data.settings.theme]);

  const showUndo = (label: string, prev: PlanKaroData) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoState({ label, prev });
    undoTimerRef.current = window.setTimeout(() => setUndoState(null), 5000);
  };

  const handleUndo = () => {
    if (!undoState) return;
    setData(undoState.prev);
    setUndoState(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  };

  const activeItems = useMemo(
    () => data.items.filter((i) => !i.deletedAt && i.status === 'active'),
    [data.items],
  );

  const grouped = useMemo(() => groupItemsByBucket(data.items), [data.items]);

  const eventItems = useMemo(
    () =>
      activeItems
        .filter((i) => i.type === 'event' || i.type === 'registration')
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [activeItems],
  );

  const linkedinItems = useMemo(
    () =>
      data.items
        .filter((i) => !i.deletedAt && i.type === 'linkedin')
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [data.items],
  );

  const routineItems = useMemo(
    () =>
      activeItems
        .filter((i) => i.type === 'workout' || i.type === 'medicine')
        .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()),
    [activeItems],
  );

  const inboxCaptures = useMemo(
    () => data.captures.filter((c) => c.status === 'inbox'),
    [data.captures],
  );

  const openQuickAdd = (type: ItemType = 'task', title = '', notes = '') => {
    setQuickAddType(type);
    setQuickAddTitle(title);
    setQuickAddNotes(notes);
    setQuickAddOpen(true);
  };

  const handleAddItem = (
    payload: Omit<PlannerItem, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
  ) => {
    const nowIso = new Date().toISOString();
    const newItem: PlannerItem = {
      ...payload,
      id: crypto.randomUUID(),
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
      deletedAt: null,
    };
    setData((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
    }));
  };

  const handleDone = (id: string) => {
    const target = data.items.find((i) => i.id === id);
    if (!target) return;
    const prevSnapshot = data;
    const nowIso = new Date().toISOString();
    const nextDate = getNextOccurrence(new Date(target.dueAt), target.repeatRule);

    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        if (nextDate) {
          return { ...item, dueAt: nextDate.toISOString(), updatedAt: nowIso };
        }
        return {
          ...item,
          status: 'done',
          linkedinStage: item.type === 'linkedin' ? 'posted' : item.linkedinStage,
          registrationDone: item.type === 'registration' ? true : item.registrationDone,
          updatedAt: nowIso,
        };
      }),
      completions: [
        {
          id: crypto.randomUUID(),
          itemId: id,
          scheduledFor: target.dueAt,
          action: 'done' as const,
          actedAt: nowIso,
        },
        ...prev.completions,
      ].slice(0, 200),
    }));

    showUndo(nextDate ? `Done! Next scheduled.` : `"${target.title}" done.`, prevSnapshot);
  };

  const handleSnooze = (id: string, minutes = 10) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const base = Math.max(Date.now(), new Date(item.dueAt).getTime());
        return {
          ...item,
          dueAt: new Date(base + minutes * 60 * 1000).toISOString(),
          updatedAt: nowIso,
        };
      }),
    }));
  };

  const handleDelete = (id: string) => {
    const target = data.items.find((i) => i.id === id);
    if (!target) return;
    const prevSnapshot = data;
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, deletedAt: nowIso, updatedAt: nowIso } : item,
      ),
    }));
    showUndo(`Deleted "${target.title}".`, prevSnapshot);
  };

  const handleToggleRegistration = (id: string) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? { ...item, registrationDone: !item.registrationDone, updatedAt: nowIso }
          : item,
      ),
    }));
  };

  const handleAdvanceLinkedIn = (id: string) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id || item.type !== 'linkedin') return item;
        const current = item.linkedinStage ?? 'idea';
        const idx = STAGE_ORDER.indexOf(current);
        const nextStage = STAGE_ORDER[(idx + 1) % STAGE_ORDER.length];
        return {
          ...item,
          linkedinStage: nextStage,
          status: nextStage === 'posted' ? 'done' : 'active',
          updatedAt: nowIso,
        };
      }),
    }));
  };

  const handleWaterAdd = () => {
    const todayKey = getLocalDateKey();
    setData((prev) => ({
      ...prev,
      water: {
        ...prev.water,
        todayCount:
          prev.water.lastUpdatedDate === todayKey ? prev.water.todayCount + 1 : 1,
        lastUpdatedDate: todayKey,
      },
    }));
  };

  const handleWaterReset = () => {
    setData((prev) => ({
      ...prev,
      water: { ...prev.water, todayCount: 0, lastUpdatedDate: getLocalDateKey() },
    }));
  };

  const handleAddCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captureText.trim()) return;
    const isReel = captureUrl.includes('instagram.com') || captureText.toLowerCase().includes('reel');
    const newCapture: CaptureItem = {
      id: crypto.randomUUID(),
      source: isReel ? 'reel' : 'manual',
      text: captureText.trim(),
      url: captureUrl.trim() || undefined,
      suggestedType: captureText.toLowerCase().includes('linkedin')
        ? 'linkedin'
        : isReel
          ? 'task'
          : 'task',
      status: 'inbox',
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, captures: [newCapture, ...prev.captures] }));
    setCaptureText('');
    setCaptureUrl('');
  };

  const handleScheduleCapture = (cap: CaptureItem) => {
    openQuickAdd(cap.suggestedType ?? 'task', cap.text, cap.url ? `Link: ${cap.url}` : cap.note ?? '');
    setData((prev) => ({
      ...prev,
      captures: prev.captures.map((c) => (c.id === cap.id ? { ...c, status: 'saved' } : c)),
    }));
  };

  const handleDiscardCapture = (id: string) => {
    setData((prev) => ({
      ...prev,
      captures: prev.captures.map((c) => (c.id === id ? { ...c, status: 'discarded' } : c)),
    }));
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const todayDateLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const waterPct = Math.min(
    100,
    Math.round((data.water.todayCount / Math.max(1, data.water.dailyGoal)) * 100),
  );

  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50 pb-28 dark:bg-slate-950">
      {/* Header */}
      <header className="safe-top sticky top-0 z-20 border-b border-slate-200/70 bg-slate-50/90 px-4 pb-3 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              PlanKaro
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {todayDateLabel} · Events, LinkedIn, Routine &amp; Inbox
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Settings"
            className="rounded-2xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="space-y-5 px-4 pt-4">
        {/* TAB 1: AAJ */}
        {tab === 'aaj' && (
          <>
            {/* Telegram status pill */}
            {!data.settings.telegramHandle && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="flex w-full items-center gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/80 p-3 text-left dark:border-blue-900/60 dark:bg-blue-950/30"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Send className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Telegram follow-up reminders ready
                  </p>
                  <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                    Connect bot for Done/Snooze pings &amp; Reel forwarding
                  </p>
                </div>
              </button>
            )}

            {/* Quick water bar */}
            <div className="flex items-center justify-between rounded-2xl border border-cyan-200/70 bg-cyan-50/70 px-4 py-3 dark:border-cyan-900/50 dark:bg-cyan-950/25">
              <div className="flex items-center gap-3">
                <Droplets className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Paani: {data.water.todayCount}/{data.water.dailyGoal} glass
                  </p>
                  <div className="mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-cyan-200/80 dark:bg-cyan-900/60">
                    <div
                      className="h-full rounded-full bg-cyan-500 transition-all"
                      style={{ width: `${waterPct}%` }}
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleWaterAdd}
                className="rounded-xl bg-cyan-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm active:scale-95"
              >
                +1 Glass
              </button>
            </div>

            {grouped.overdue.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Overdue ({grouped.overdue.length})
                </h2>
                {grouped.overdue.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isOverdue
                    onDone={handleDone}
                    onSnooze={handleSnooze}
                    onDelete={handleDelete}
                    onToggleRegistration={handleToggleRegistration}
                    onAdvanceLinkedIn={handleAdvanceLinkedIn}
                  />
                ))}
              </section>
            )}

            <section className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Aaj ({grouped.today.length})
              </h2>
              {grouped.today.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/40">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
                  <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Aaj ka sab clear hai!
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Neeche + button se naya task, event ya post add karo.
                  </p>
                </div>
              ) : (
                grouped.today.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onDone={handleDone}
                    onSnooze={handleSnooze}
                    onDelete={handleDelete}
                    onToggleRegistration={handleToggleRegistration}
                    onAdvanceLinkedIn={handleAdvanceLinkedIn}
                  />
                ))
              )}
            </section>

            {grouped.upcoming.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Upcoming ({grouped.upcoming.length})
                </h2>
                {grouped.upcoming.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onDone={handleDone}
                    onSnooze={handleSnooze}
                    onDelete={handleDelete}
                    onToggleRegistration={handleToggleRegistration}
                    onAdvanceLinkedIn={handleAdvanceLinkedIn}
                  />
                ))}
              </section>
            )}
          </>
        )}

        {/* TAB 2: EVENTS & REGISTRATIONS */}
        {tab === 'events' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Events, Functions &amp; Registrations
                </h2>
                <p className="text-xs text-slate-500">
                  Deadlines, venues, fees &amp; links ek jagah
                </p>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd('registration')}
                className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white"
              >
                + Reg
              </button>
            </div>

            {eventItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-800">
                Koi upcoming event ya registration nahi hai.
              </div>
            ) : (
              eventItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isOverdue={new Date(item.dueAt).getTime() < Date.now()}
                  onDone={handleDone}
                  onSnooze={handleSnooze}
                  onDelete={handleDelete}
                  onToggleRegistration={handleToggleRegistration}
                />
              ))
            )}
          </section>
        )}

        {/* TAB 3: LINKEDIN CONTENT PIPELINE */}
        {tab === 'content' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  LinkedIn Posting Pipeline
                </h2>
                <p className="text-xs text-slate-500">
                  Idea → Draft → Scheduled → Posted
                </p>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd('linkedin')}
                className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                + Post
              </button>
            </div>

            {/* Stage counts */}
            <div className="grid grid-cols-4 gap-2">
              {STAGE_ORDER.map((stage) => {
                const count = linkedinItems.filter(
                  (i) => (i.linkedinStage ?? 'idea') === stage,
                ).length;
                return (
                  <div
                    key={stage}
                    className="rounded-2xl border border-slate-200 bg-white p-2.5 text-center dark:border-slate-800 dark:bg-slate-900"
                  >
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">{count}</p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {LINKEDIN_STAGE_META[stage].label}
                    </p>
                  </div>
                );
              })}
            </div>

            {linkedinItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-800">
                Pehla LinkedIn post idea add karo!
              </div>
            ) : (
              linkedinItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isOverdue={
                    item.status === 'active' && new Date(item.dueAt).getTime() < Date.now()
                  }
                  onDone={handleDone}
                  onSnooze={handleSnooze}
                  onDelete={handleDelete}
                  onAdvanceLinkedIn={handleAdvanceLinkedIn}
                />
              ))
            )}
          </section>
        )}

        {/* TAB 4: ROUTINE (WORKOUT, MEDICINE, WATER) */}
        {tab === 'routine' && (
          <section className="space-y-4">
            {/* Water tracker card */}
            <div className="rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-600 p-5 text-white shadow-lg shadow-cyan-500/20">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-100">
                    Daily Water Goal
                  </p>
                  <p className="mt-1 text-3xl font-extrabold">
                    {data.water.todayCount}{' '}
                    <span className="text-lg font-semibold text-cyan-100">
                      / {data.water.dailyGoal} glass
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-cyan-100">
                    Har {data.water.intervalMinutes} min ({data.water.startHour}:00–
                    {data.water.endHour}:00)
                  </p>
                </div>
                <Droplets className="h-9 w-9 text-cyan-100" />
              </div>

              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full rounded-full bg-white transition-all"
                  style={{ width: `${waterPct}%` }}
                />
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleWaterAdd}
                  className="flex-1 rounded-2xl bg-white py-3 text-sm font-bold text-blue-700 shadow-sm active:scale-[0.98]"
                >
                  +1 Glass Piya
                </button>
                <button
                  type="button"
                  onClick={handleWaterReset}
                  className="rounded-2xl bg-white/20 px-4 py-3 text-xs font-semibold text-white"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Workouts &amp; Medicines
              </h2>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => openQuickAdd('workout')}
                  className="rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  + Workout
                </button>
                <button
                  type="button"
                  onClick={() => openQuickAdd('medicine')}
                  className="rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  + Dawai
                </button>
              </div>
            </div>

            {routineItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-800">
                Koi workout ya medicine schedule nahi hai.
              </div>
            ) : (
              routineItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  isOverdue={new Date(item.dueAt).getTime() < Date.now()}
                  onDone={handleDone}
                  onSnooze={handleSnooze}
                  onDelete={handleDelete}
                />
              ))
            )}
          </section>
        )}

        {/* TAB 5: REELS & IDEAS INBOX */}
        {tab === 'inbox' && (
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Reels &amp; Ideas Inbox
              </h2>
              <p className="text-xs text-slate-500">
                Telegram se forwarded links/notes/ideas yaha aayenge. Kab karna hai decide karo!
              </p>
            </div>

            <form
              onSubmit={handleAddCapture}
              className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <input
                type="text"
                placeholder="Idea / Reel summary / Isme kya karna hai?"
                value={captureText}
                onChange={(e) => setCaptureText(e.target.value)}
                className="w-full rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 dark:bg-slate-800 dark:text-white"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Optional Reel/link URL"
                  value={captureUrl}
                  onChange={(e) => setCaptureUrl(e.target.value)}
                  className="flex-1 rounded-xl bg-slate-50 px-3.5 py-2 text-xs outline-none dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Save
                </button>
              </div>
            </form>

            {inboxCaptures.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-800">
                <Sparkles className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-xs font-medium text-slate-500">
                  Inbox khali hai. Koi reel ya idea paste karo!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {inboxCaptures.map((cap) => (
                  <div
                    key={cap.id}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                        {cap.source}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDiscardCapture(cap.id)}
                        className="text-slate-400 hover:text-rose-500"
                        aria-label="Discard"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {cap.text}
                    </p>
                    {cap.note && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{cap.note}</p>
                    )}
                    {cap.url && (
                      <a
                        href={cap.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open link
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleScheduleCapture(cap)}
                      className="mt-3 w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900"
                    >
                      Kab karna hai? (Schedule →)
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Undo toast */}
      {undoState && (
        <div className="fixed bottom-24 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl dark:bg-slate-100 dark:text-slate-900">
          <span className="truncate pr-2">{undoState.label}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex shrink-0 items-center gap-1 font-bold text-blue-400 dark:text-blue-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>
        </div>
      )}

      {/* Floating Quick Add button */}
      <button
        type="button"
        onClick={() =>
          openQuickAdd(
            tab === 'events'
              ? 'event'
              : tab === 'content'
                ? 'linkedin'
                : tab === 'routine'
                  ? 'workout'
                  : 'task',
          )
        }
        aria-label="Quick Add"
        className="fixed bottom-20 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl shadow-blue-600/35 transition-transform active:scale-90 hover:bg-blue-700"
      >
        <Plus className="h-7 w-7 stroke-[2.5]" />
      </button>

      <BottomNav active={tab} inboxCount={inboxCaptures.length} onChange={setTab} />

      <QuickAddSheet
        open={quickAddOpen}
        defaultType={quickAddType}
        initialTitle={quickAddTitle}
        initialNotes={quickAddNotes}
        onClose={() => setQuickAddOpen(false)}
        onAdd={handleAddItem}
      />

      <SettingsModal
        open={settingsOpen}
        data={data}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onImportData={(imported) => setData(imported)}
      />
    </div>
  );
}
