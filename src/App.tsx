import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Inbox, Plus, RotateCcw, Settings } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { BrandLogo } from './components/BrandLogo';
import { DayNotesRail } from './components/DayNotesRail';
import { GlassParticles } from './components/GlassParticles';
import { IosDynamicIsland } from './components/IosDynamicIsland';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { QuickAddSheet } from './components/QuickAddSheet';
import { Sidebar } from './components/Sidebar';
import { getLocalDateKey, getNextOccurrence, groupItemsByBucket } from './lib/schedule';
import { loadData, saveData } from './lib/storage';
import { isSupabaseConfigured, pullCloudState, pushCloudState } from './lib/supabase';
import { initCardTilt3D } from './lib/tilt3d';
import { LoginPage } from './pages/LoginPage';
import { TodayPage } from './pages/TodayPage';

const CalendarPage = lazy(() => import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })));
const FamilyPage = lazy(() => import('./pages/FamilyPage').then((m) => ({ default: m.FamilyPage })));
const InboxPage = lazy(() => import('./pages/InboxPage').then((m) => ({ default: m.InboxPage })));
const JournalPage = lazy(() => import('./pages/JournalPage').then((m) => ({ default: m.JournalPage })));
const MilestonesPage = lazy(() => import('./pages/MilestonesPage').then((m) => ({ default: m.MilestonesPage })));
const MoneyPage = lazy(() => import('./pages/MoneyPage').then((m) => ({ default: m.MoneyPage })));
const MoodHeatmapPage = lazy(() => import('./pages/MoodHeatmapPage').then((m) => ({ default: m.MoodHeatmapPage })));
const PlansPage = lazy(() => import('./pages/PlansPage').then((m) => ({ default: m.PlansPage })));
const RemindersPage = lazy(() => import('./pages/RemindersPage').then((m) => ({ default: m.RemindersPage })));
const RoutinePage = lazy(() => import('./pages/RoutinePage').then((m) => ({ default: m.RoutinePage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const TripsPage = lazy(() => import('./pages/TripsPage').then((m) => ({ default: m.TripsPage })));
import type {
  AppSettings,
  ApplicationEntry,
  ApplicationStatus,
  BirthdayEntry,
  CaptureItem,
  Expense,
  ItemType,
  JournalMood,
  LinkedInStage,
  Milestone,
  PackingCategory,
  PlanKaroData,
  PlannerItem,
  PurchaseItem,
  RunLog,
  StreakTracker,
  TabKey,
  Trip,
} from './types';

const VALID_TABS: TabKey[] = [
  'aaj',
  'calendar',
  'plans',
  'events',
  'routine',
  'money',
  'trips',
  'family',
  'milestones',
  'journal',
  'heatmap',
  'inbox',
  'reminders',
  'settings',
];
const STAGE_ORDER: LinkedInStage[] = ['idea', 'draft', 'scheduled', 'posted'];

function getInitialTab(): TabKey {
  const hash = window.location.hash.replace('#/', '').replace('#', '') as TabKey;
  return VALID_TABS.includes(hash) ? hash : 'aaj';
}

export default function App() {
  const [data, setData] = useState<PlanKaroData>(() => loadData());
  const [tab, setTab] = useState<TabKey>(getInitialTab);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<ItemType>('task');
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddNotes, setQuickAddNotes] = useState('');
  const [quickAddDueAt, setQuickAddDueAt] = useState<string | undefined>(undefined);
  const [undoState, setUndoState] = useState<{ label: string; prev: PlanKaroData } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const navigate = (next: TabKey) => {
    setTab(next);
    window.location.hash = `#/${next}`;
  };

  useEffect(() => {
    const onHash = () => setTab(getInitialTab());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => initCardTilt3D(), []);

  useEffect(() => {
    saveData(data);
    if (!isSupabaseConfigured()) return;
    const timer = window.setTimeout(() => {
      void pushCloudState(data);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [data]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    void pullCloudState().then((res) => {
      if (!cancelled && res.ok && res.data && Array.isArray(res.data.items)) {
        setData(res.data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openQuickAdd('task');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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
  const eventsCount = activeItems.filter(
    (i) => i.type === 'event' || i.type === 'registration',
  ).length;
  const assignmentsCount = activeItems.filter((i) => i.type === 'assignment').length;
  const inboxCount = data.captures.filter((c) => c.status === 'inbox').length;

  const waterPct = Math.min(
    100,
    Math.round((data.water.todayLiters / Math.max(0.5, data.water.dailyGoalL)) * 100),
  );
  const stepsPct = Math.min(
    100,
    Math.round((data.fitness.todaySteps / Math.max(1, data.fitness.stepGoal)) * 100),
  );
  const totalMSteps = data.milestones.reduce((s, m) => s + m.steps.length, 0);
  const doneMSteps = data.milestones.reduce((s, m) => s + m.steps.filter((x) => x.done).length, 0);
  const milestonePct = totalMSteps > 0 ? Math.round((doneMSteps / totalMSteps) * 100) : 0;
  const monthPrefix = getLocalDateKey().slice(0, 7);
  const monthSpent = data.money.expenses
    .filter((e) => e.date.startsWith(monthPrefix))
    .reduce((sum, e) => sum + e.amountInr, 0);
  const budgetPct = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        ((data.money.monthlyBudgetInr - monthSpent) / Math.max(1, data.money.monthlyBudgetInr)) *
          100,
      ),
    ),
  );
  const dailyScorePct = Math.round((waterPct + stepsPct + milestonePct + budgetPct) / 4);
  const isDark =
    data.settings.theme === 'dark' ||
    (data.settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleToggleDark = () => {
    handleUpdateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const handleQuickMood = (mood: JournalMood) => {
    const todayKey = getLocalDateKey();
    setData((prev) => ({
      ...prev,
      moodLog: { ...prev.moodLog, [todayKey]: mood },
    }));
  };

  const handleSetMoodForDate = (dateKey: string, mood: JournalMood) => {
    setData((prev) => ({
      ...prev,
      moodLog: { ...prev.moodLog, [dateKey]: mood },
    }));
  };

  const handleUpdateItemNote = (id: string, notes: string) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, notes, updatedAt: nowIso } : item,
      ),
    }));
  };

  const handleUpdateItem = (id: string, patch: Partial<PlannerItem>) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: nowIso } : item,
      ),
    }));
  };

  const handleAddItemStep = (id: string, text: string) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id
          ? {
              ...item,
              steps: [...(item.steps ?? []), { id: crypto.randomUUID(), text, done: false }],
              updatedAt: nowIso,
            }
          : item,
      ),
    }));
  };

  const handleToggleItemStep = (itemId: string, stepId: string) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const nextSteps = (item.steps ?? []).map((st) =>
          st.id === stepId ? { ...st, done: !st.done } : st,
        );
        const allDone = nextSteps.length > 0 && nextSteps.every((st) => st.done);
        return {
          ...item,
          steps: nextSteps,
          status: allDone ? 'done' : item.status,
          updatedAt: nowIso,
        };
      }),
    }));
  };

  const handleMoveItemHour = (id: string, hour: number) => {
    const nowIso = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const d = new Date(item.dueAt);
        d.setHours(hour, 0, 0, 0);
        return { ...item, dueAt: d.toISOString(), updatedAt: nowIso };
      }),
    }));
  };

  const handleMoveItemDate = (id: string, dateKey: string, hour?: number) => {
    const nowIso = new Date().toISOString();
    const [yy, mm, dd] = dateKey.split('-').map(Number);
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const d = new Date(item.dueAt);
        d.setFullYear(yy, mm - 1, dd);
        if (typeof hour === 'number') {
          d.setHours(hour, 0, 0, 0);
        }
        return { ...item, dueAt: d.toISOString(), updatedAt: nowIso };
      }),
    }));
  };

  const handleAddBirthday = (b: Omit<BirthdayEntry, 'id'>) => {
    setData((prev) => ({
      ...prev,
      birthdays: [...prev.birthdays, { ...b, id: crypto.randomUUID() }],
    }));
  };

  const handleDeleteBirthday = (id: string) => {
    setData((prev) => ({
      ...prev,
      birthdays: prev.birthdays.filter((b) => b.id !== id),
    }));
  };

  const openQuickAdd = (type: ItemType = 'task', title = '', notes = '', dueAt?: string) => {
    setQuickAddType(type);
    setQuickAddTitle(title);
    setQuickAddNotes(notes);
    setQuickAddDueAt(dueAt);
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
    setData((prev) => ({ ...prev, items: [newItem, ...prev.items] }));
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

    showUndo(nextDate ? 'Done. Next occurrence scheduled.' : `"${target.title}" done.`, prevSnapshot);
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

  // 1L Bottle water tracking
  const handleAddWater = (liters: number) => {
    const todayKey = getLocalDateKey();
    setData((prev) => {
      const current = prev.water.lastUpdatedDate === todayKey ? prev.water.todayLiters : 0;
      const next = Math.max(0, Math.round((current + liters) * 10) / 10);
      return {
        ...prev,
        water: { ...prev.water, todayLiters: next, lastUpdatedDate: todayKey },
      };
    });
  };

  const handleResetWater = () => {
    setData((prev) => ({
      ...prev,
      water: { ...prev.water, todayLiters: 0, lastUpdatedDate: getLocalDateKey() },
    }));
  };

  // Walking steps & Running logs
  const handleAddSteps = (steps: number) => {
    const todayKey = getLocalDateKey();
    setData((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        todaySteps:
          (prev.fitness.lastStepsDate === todayKey ? prev.fitness.todaySteps : 0) + steps,
        lastStepsDate: todayKey,
      },
    }));
  };

  const handleSetSteps = (steps: number) => {
    setData((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        todaySteps: Math.max(0, steps),
        lastStepsDate: getLocalDateKey(),
      },
    }));
  };

  const handleAddRun = (run: Omit<RunLog, 'id'>) => {
    setData((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        runs: [{ ...run, id: crypto.randomUUID() }, ...prev.fitness.runs],
      },
    }));
  };

  const handleDeleteRun = (id: string) => {
    setData((prev) => ({
      ...prev,
      fitness: { ...prev.fitness, runs: prev.fitness.runs.filter((r) => r.id !== id) },
    }));
  };

  // Money & Safe-to-Spend handlers
  const handleAddExpense = (exp: Omit<Expense, 'id' | 'createdAt'>) => {
    setData((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        expenses: [
          { ...exp, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
          ...prev.money.expenses,
        ],
      },
    }));
  };

  const handleDeleteExpense = (id: string) => {
    setData((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        expenses: prev.money.expenses.filter((e) => e.id !== id),
      },
    }));
  };

  const handleUpdateBudget = (monthlyBudgetInr: number) => {
    setData((prev) => ({
      ...prev,
      money: { ...prev.money, monthlyBudgetInr },
    }));
  };

  const handleAddSavings = (amountInr: number) => {
    setData((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        savingsCurrentInr: prev.money.savingsCurrentInr + amountInr,
      },
    }));
  };

  // Trips, Packing & Purchases handlers
  const handleAddTrip = (trip: Omit<Trip, 'id' | 'packing'>) => {
    const newTrip: Trip = {
      ...trip,
      id: crypto.randomUUID(),
      packing: [
        { id: crypto.randomUUID(), label: 'ID Proof', category: 'essentials', packed: false },
        { id: crypto.randomUUID(), label: '1L Water Bottle', category: 'essentials', packed: false },
        { id: crypto.randomUUID(), label: 'Charger & Power Bank', category: 'tech', packed: false },
        { id: crypto.randomUUID(), label: 'Medicines', category: 'health', packed: false },
      ],
    };
    setData((prev) => ({ ...prev, trips: [newTrip, ...prev.trips] }));
  };

  const handleTogglePacking = (tripId: string, itemId: string) => {
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              packing: t.packing.map((p) => (p.id === itemId ? { ...p, packed: !p.packed } : p)),
            }
          : t,
      ),
    }));
  };

  const handleAddPackingItem = (tripId: string, label: string, category: PackingCategory) => {
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              packing: [...t.packing, { id: crypto.randomUUID(), label, category, packed: false }],
            }
          : t,
      ),
    }));
  };

  const handleAddPurchase = (item: Omit<PurchaseItem, 'id' | 'bought'>) => {
    setData((prev) => ({
      ...prev,
      purchases: [{ ...item, id: crypto.randomUUID(), bought: false }, ...prev.purchases],
    }));
  };

  const handleTogglePurchaseBought = (
    id: string,
    logAsSpend: boolean,
    actualPriceInr?: number,
    accountId?: string,
  ) => {
    const target = data.purchases.find((p) => p.id === id);
    if (!target) return;
    const spendAmt =
      typeof actualPriceInr === 'number' && Number.isFinite(actualPriceInr) && actualPriceInr > 0
        ? Math.round(actualPriceInr)
        : target.estimatedPriceInr;

    if (logAsSpend && spendAmt > 0 && accountId) {
      try {
        const raw = localStorage.getItem('plankaro_accounts_v1');
        if (raw) {
          const accs = JSON.parse(raw) as { id: string; name: string; balance: number; color: string }[];
          const updated = accs.map((a) =>
            a.id === accountId ? { ...a, balance: Math.max(0, a.balance - spendAmt) } : a,
          );
          localStorage.setItem('plankaro_accounts_v1', JSON.stringify(updated));
        }
      } catch {
        // ignore storage error
      }
    }

    setData((prev) => {
      const nextPurchases = prev.purchases.map((p) =>
        p.id === id ? { ...p, bought: true, estimatedPriceInr: spendAmt } : p,
      );
      const nextExpenses =
        logAsSpend && spendAmt > 0
          ? [
              {
                id: crypto.randomUUID(),
                date: getLocalDateKey(),
                amountInr: spendAmt,
                category: 'shopping' as const,
                note: target.title,
                createdAt: new Date().toISOString(),
              },
              ...prev.money.expenses,
            ]
          : prev.money.expenses;
      return {
        ...prev,
        purchases: nextPurchases,
        money: { ...prev.money, expenses: nextExpenses },
      };
    });
  };

  const handleDeletePurchase = (id: string) => {
    setData((prev) => ({
      ...prev,
      purchases: prev.purchases.filter((p) => p.id !== id),
    }));
  };

  // Milestones handlers
  const handleAddMilestone = (m: Omit<Milestone, 'id' | 'createdAt' | 'steps'>) => {
    setData((prev) => ({
      ...prev,
      milestones: [
        {
          ...m,
          id: crypto.randomUUID(),
          steps: [{ id: crypto.randomUUID(), label: 'First step', done: false }],
          createdAt: new Date().toISOString(),
        },
        ...prev.milestones,
      ],
    }));
  };

  const handleToggleMilestoneStep = (milestoneId: string, stepId: string) => {
    setData((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              steps: m.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
            }
          : m,
      ),
    }));
  };

  const handleAddMilestoneStep = (milestoneId: string, label: string) => {
    setData((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId
          ? { ...m, steps: [...m.steps, { id: crypto.randomUUID(), label, done: false }] }
          : m,
      ),
    }));
  };

  const handleDeleteMilestone = (id: string) => {
    setData((prev) => ({ ...prev, milestones: prev.milestones.filter((m) => m.id !== id) }));
  };

  // Streak toggle helper (Journal written check-in + No Sugar)
  const toggleStreak = (t: StreakTracker): StreakTracker => {
    const todayKey = getLocalDateKey();
    const dayIdx = (new Date().getDay() + 6) % 7;
    const nextDone = !t.doneToday;
    const nextStreak = nextDone ? t.streak + 1 : Math.max(0, t.streak - 1);
    const nextWeek = [...t.week];
    nextWeek[dayIdx] = nextDone;
    return {
      ...t,
      doneToday: nextDone,
      lastCheckedDate: nextDone ? todayKey : '',
      streak: nextStreak,
      bestStreak: Math.max(t.bestStreak, nextStreak),
      week: nextWeek,
    };
  };

  const handleToggleJournalToday = () => {
    setData((prev) => ({ ...prev, journalStreak: toggleStreak(prev.journalStreak) }));
  };

  const handleToggleNoSugarToday = () => {
    setData((prev) => ({ ...prev, noSugar: toggleStreak(prev.noSugar) }));
  };

  // Applications & Follow-ups handlers
  const APP_STATUS_ORDER: ApplicationStatus[] = [
    'applied',
    'followup_due',
    'interview',
    'offer',
    'closed',
  ];

  const handleAddApplication = (app: Omit<ApplicationEntry, 'id'>) => {
    setData((prev) => ({
      ...prev,
      applications: [{ ...app, id: crypto.randomUUID() }, ...prev.applications],
    }));
  };

  const handleCycleApplicationStatus = (id: string) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => {
        if (a.id !== id) return a;
        const idx = APP_STATUS_ORDER.indexOf(a.status);
        return { ...a, status: APP_STATUS_ORDER[(idx + 1) % APP_STATUS_ORDER.length] };
      }),
    }));
  };

  const handleDeleteApplication = (id: string) => {
    setData((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
    }));
  };

  const handleSignIn = (name: string, email: string, displayName?: string) => {
    setData((prev) => ({
      ...prev,
      auth: { signedIn: true, name, displayName: displayName || name, email },
    }));
  };

  // Inbox captures
  const handleAddCapture = (text: string, url?: string) => {
    const isReel = Boolean(url?.includes('instagram.com') || text.toLowerCase().includes('reel'));
    const newCapture: CaptureItem = {
      id: crypto.randomUUID(),
      source: isReel ? 'reel' : 'manual',
      text,
      url,
      suggestedType: text.toLowerCase().includes('linkedin') ? 'linkedin' : 'task',
      status: 'inbox',
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({ ...prev, captures: [newCapture, ...prev.captures] }));
  };

  const handleScheduleCapture = (cap: CaptureItem) => {
    openQuickAdd(
      cap.suggestedType ?? 'task',
      cap.text,
      cap.url ? `Link: ${cap.url}` : cap.note ?? '',
    );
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

  if (!data.auth.signedIn) {
    return <LoginPage onSignIn={handleSignIn} />;
  }

  return (
    <div className="relative flex min-h-screen w-full overflow-x-clip">
      <div className="relative z-10 flex min-h-screen w-full min-w-0">
      <GlassParticles />
      <Sidebar
        active={tab}
        inboxCount={inboxCount}
        eventsCount={eventsCount}
        dailyScorePct={dailyScorePct}
        isDark={isDark}
        onToggleDark={handleToggleDark}
        onChange={navigate}
        onQuickAdd={() => openQuickAdd('task')}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile iOS liquid glass top header */}
        <header className="pk-glass-bar safe-top sticky top-0 z-20 flex items-center justify-between border-b px-3 pb-2 pt-2 lg:hidden">
          <button
            type="button"
            onClick={() => navigate('aaj')}
            className="flex min-w-0 items-center text-left"
          >
            <BrandLogo size={32} withWordmark />
          </button>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => navigate('calendar')}
              aria-label="Open Calendar"
              className={`flex h-11 w-11 items-center justify-center rounded-2xl transition active:scale-95 ${
                tab === 'calendar'
                  ? 'bg-[#2563eb]/18 text-[#2563eb]'
                  : 'text-[#2563eb]/85 hover:bg-white/30'
              }`}
            >
              <Calendar className="h-[26px] w-[26px] stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('inbox')}
              aria-label="Open Inbox"
              className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition active:scale-95 ${
                tab === 'inbox'
                  ? 'bg-[#9333ea]/18 text-[#9333ea]'
                  : 'text-[#9333ea]/85 hover:bg-white/30'
              }`}
            >
              <Inbox className="h-[26px] w-[26px] stroke-[2.5]" />
              {inboxCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e5486a] px-1 text-[9px] font-bold text-white ring-2 ring-white/80 dark:ring-[#0e1530]">
                  {inboxCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label="Open Settings"
              className={`flex h-11 w-11 items-center justify-center rounded-2xl transition active:scale-95 ${
                tab === 'settings'
                  ? 'bg-[#475569]/18 text-[#334155] dark:text-[#e2e8f0]'
                  : 'text-[#475569] hover:bg-white/30 dark:text-[#94a3b8]'
              }`}
            >
              <Settings className="h-[26px] w-[26px] stroke-[2.5]" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-3 pb-28 pt-2 sm:px-6 lg:px-8 lg:pb-12 lg:pt-3">
          <IosDynamicIsland
            waterMl={Math.round(data.water.todayLiters * 1000)}
            steps={data.fitness.todaySteps}
            monthSpent={monthSpent}
          />
          <div className="h-3" />
          <Suspense
            fallback={
              <div className="dl-card flex h-44 items-center justify-center text-xs font-semibold pk-text-muted">
                Loading…
              </div>
            }
          >
          {tab === 'aaj' && (
            <TodayPage
              data={data}
              grouped={grouped}
              eventsCount={eventsCount}
              assignmentsCount={assignmentsCount}
              onNavigate={navigate}
              onQuickAdd={(t) => openQuickAdd(t)}
              onAddQuickTask={(title) =>
                handleAddItem({
                  type: 'task',
                  title,
                  dueAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
                  repeatRule: 'none',
                  priority: 'medium',
                })
              }
              onUpdateItemNote={handleUpdateItemNote}
              onUpdateItem={handleUpdateItem}
              onAddItemStep={handleAddItemStep}
              onToggleItemStep={handleToggleItemStep}
              onMoveItemHour={handleMoveItemHour}
              onAddWater={handleAddWater}
              onDone={handleDone}
              onQuickMood={handleQuickMood}
              onSetMoodForDate={handleSetMoodForDate}
              onSnooze={handleSnooze}
              onDelete={handleDelete}
              onToggleRegistration={handleToggleRegistration}
              onAdvanceLinkedIn={handleAdvanceLinkedIn}
            />
          )}

          {tab === 'plans' && (
            <PlansPage
              data={data}
              onAddMilestone={handleAddMilestone}
              onToggleMilestoneStep={handleToggleMilestoneStep}
              onTogglePacking={handleTogglePacking}
              onAddPackingItem={handleAddPackingItem}
              onNavigate={navigate}
            />
          )}

          {tab === 'calendar' && (
            <CalendarPage
              items={data.items}
              birthdays={data.birthdays}
              trips={data.trips}
              applications={data.applications}
              milestones={data.milestones}
              onAddOnDate={(iso) => openQuickAdd('event', '', '', iso)}
              onAddItem={handleAddItem}
              onMoveItemDate={handleMoveItemDate}
              onDone={handleDone}
              onDelete={handleDelete}
              onNavigate={navigate}
            />
          )}

          {tab === 'events' && (
            <EventsPage
              items={data.items}
              applications={data.applications}
              onQuickAdd={(t) => openQuickAdd(t)}
              onAddApplication={handleAddApplication}
              onCycleApplicationStatus={handleCycleApplicationStatus}
              onDeleteApplication={handleDeleteApplication}
              onDone={handleDone}
              onSnooze={handleSnooze}
              onDelete={handleDelete}
              onToggleRegistration={handleToggleRegistration}
            />
          )}

          {tab === 'routine' && (
            <RoutinePage
              items={data.items}
              water={data.water}
              fitness={data.fitness}
              onAddWater={handleAddWater}
              onResetWater={handleResetWater}
              onAddSteps={handleAddSteps}
              onSetSteps={handleSetSteps}
              onAddRun={handleAddRun}
              onDeleteRun={handleDeleteRun}
              onQuickAdd={(t) => openQuickAdd(t)}
              onDone={handleDone}
              onSnooze={handleSnooze}
              onDelete={handleDelete}
            />
          )}

          {tab === 'money' && (
            <MoneyPage
              money={data.money}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              onUpdateBudget={handleUpdateBudget}
              onAddSavings={handleAddSavings}
            />
          )}

          {tab === 'trips' && (
            <TripsPage
              trips={data.trips}
              purchases={data.purchases}
              onAddTrip={handleAddTrip}
              onTogglePacking={handleTogglePacking}
              onAddPackingItem={handleAddPackingItem}
              onAddPurchase={handleAddPurchase}
              onTogglePurchaseBought={handleTogglePurchaseBought}
              onDeletePurchase={handleDeletePurchase}
              onNavigate={navigate}
            />
          )}

          {tab === 'milestones' && (
            <MilestonesPage
              milestones={data.milestones}
              onAddMilestone={handleAddMilestone}
              onToggleStep={handleToggleMilestoneStep}
              onAddStep={handleAddMilestoneStep}
              onDeleteMilestone={handleDeleteMilestone}
            />
          )}

          {tab === 'family' && (
            <FamilyPage
              birthdays={data.birthdays}
              onAddBirthday={handleAddBirthday}
              onDeleteBirthday={handleDeleteBirthday}
              onNavigate={navigate}
              onAddToCalendar={(title, dateIso, notes) =>
                handleAddItem({
                  type: 'event',
                  title,
                  notes,
                  dueAt: new Date(`${dateIso}T09:00:00`).toISOString(),
                  repeatRule: 'none',
                  priority: 'medium',
                  location: 'Family & Festival',
                })
              }
            />
          )}

          {tab === 'heatmap' && (
            <MoodHeatmapPage
              moodLog={data.moodLog}
              onSetMoodForDate={handleSetMoodForDate}
              onNavigate={navigate}
            />
          )}

          {tab === 'journal' && (
            <JournalPage
              journalStreak={data.journalStreak}
              noSugar={data.noSugar}
              onToggleJournalToday={handleToggleJournalToday}
              onToggleNoSugarToday={handleToggleNoSugarToday}
              onNavigate={navigate}
              data={data}
            />
          )}

          {tab === 'inbox' && (
            <InboxPage
              captures={data.captures}
              onAddCapture={handleAddCapture}
              onScheduleCapture={handleScheduleCapture}
              onDiscardCapture={handleDiscardCapture}
            />
          )}

          {tab === 'reminders' && (
            <RemindersPage
              items={data.items}
              birthdays={data.birthdays}
              onNavigate={navigate}
            />
          )}

          {tab === 'settings' && (
            <SettingsPage
              data={data}
              onUpdateSettings={handleUpdateSettings}
              onUpdateProfile={(name, displayName) =>
                setData((prev) => ({
                  ...prev,
                  auth: { ...prev.auth, name, displayName },
                }))
              }
              onImportData={(imported) => setData(imported)}
              onSignOut={() =>
                setData((prev) => ({
                  ...prev,
                  auth: { ...prev.auth, signedIn: false },
                }))
              }
              onDeleteAllData={() => {
                try {
                  localStorage.removeItem('plankaro_data_v1');
                  localStorage.removeItem('plankaro_purchase_goals_v1');
                  localStorage.removeItem('plankaro_splits_v1');
                  localStorage.removeItem('plankaro_accounts_v1');
                  localStorage.removeItem('plankaro_activity_streaks_v1');
                  localStorage.removeItem('plankaro_telegram_reminders_v1');
                  localStorage.removeItem('plankaro_mood_entries_v1');
                  localStorage.removeItem('plankaro_three_good_v1');
                } catch {
                  // ignore
                }
                window.location.hash = '#/aaj';
                window.location.reload();
              }}
            />
          )}
          </Suspense>
        </main>
      </div>

      {/* Exact floating Day notes right panel */}
      <DayNotesRail
        data={data}
        nextItem={grouped.today[0] ?? grouped.upcoming[0]}
        tomorrowItems={grouped.upcoming}
        waterPct={waterPct}
        stepsPct={stepsPct}
        milestonePct={milestonePct}
        budgetPct={budgetPct}
        onAddNote={(text) => handleAddCapture(text)}
        onDeleteNote={handleDiscardCapture}
      />

      {undoState && (
        <div className="fixed bottom-24 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between rounded-[14px] bg-[#1C1C1E] px-4 py-3 text-xs font-medium text-white shadow-xl dark:bg-white dark:text-black lg:bottom-6">
          <span className="truncate pr-3">{undoState.label}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0A84FF] dark:text-[#007AFF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>
        </div>
      )}

      <PwaInstallBanner />

      <button
        type="button"
        onClick={() =>
          openQuickAdd(
            tab === 'events'
              ? 'registration'
              : tab === 'routine'
                ? 'workout'
                : 'task',
          )
        }
        aria-label="Quick Add"
        className="fixed bottom-[86px] right-4 z-30 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#3451e8] text-white shadow-lg transition-transform active:scale-95 hover:bg-[#2238c2] lg:hidden"
      >
        <Plus className="h-6 w-6 stroke-[2.5]" />
      </button>

      <BottomNav active={tab} inboxCount={inboxCount} onChange={navigate} />

      <QuickAddSheet
        open={quickAddOpen}
        defaultType={quickAddType}
        initialTitle={quickAddTitle}
        initialNotes={quickAddNotes}
        initialDueAt={quickAddDueAt}
        onClose={() => setQuickAddOpen(false)}
        onAdd={handleAddItem}
      />
      </div>
    </div>
  );
}
