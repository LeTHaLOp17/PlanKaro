import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  MessageCircle,
  PiggyBank,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { getLocalDateKey } from '../lib/schedule';
import type { Expense, ExpenseCategory, MoneyState } from '../types';

interface MoneyPageProps {
  money: MoneyState;
  onAddExpense: (exp: Omit<Expense, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateBudget: (monthlyBudgetInr: number) => void;
  onAddSavings: (amountInr: number) => void;
}

interface PurchaseGoal {
  id: string;
  name: string;
  target: number;
  saved: number;
  color: string;
  emoji: string;
}

interface BankAccount {
  id: string;
  name: string;
  balance: number;
  color: string;
}

interface SplitEntry {
  id: string;
  person: string;
  amount: number;
  note: string;
  date: string;
  settled: boolean;
  accountId?: string;
}

const GOALS_KEY = 'plankaro_purchase_goals_v1';
const SPLITS_KEY = 'plankaro_splits_v1';
const ACCOUNTS_KEY = 'plankaro_accounts_v1';

function loadAccounts(): BankAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BankAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    { id: 'acc-1', name: 'Primary Savings', balance: 15000, color: '#3451e8' },
    { id: 'acc-2', name: 'UPI / Everyday', balance: 5000, color: '#0e9f6e' },
    { id: 'acc-3', name: 'Emergency Savings', balance: 25000, color: '#7c5cff' },
  ];
}

function loadSplits(): SplitEntry[] {
  try {
    const raw = localStorage.getItem(SPLITS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SplitEntry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

const CATEGORIES: { key: ExpenseCategory; label: string; color: string }[] = [
  { key: 'food', label: 'Food', color: '#e5486a' },
  { key: 'travel', label: 'Travel', color: '#1d8fe1' },
  { key: 'shopping', label: 'Shopping', color: '#e0559b' },
  { key: 'bills', label: 'Bills', color: '#d48a00' },
  { key: 'health', label: 'Health', color: '#0e9f6e' },
  { key: 'fun', label: 'Fun', color: '#7c5cff' },
  { key: 'study', label: 'Study', color: '#3451e8' },
  { key: 'other', label: 'Other', color: '#64748b' },
];

const JAR_COLORS = ['#1d8fe1', '#7c5cff', '#0e9f6e', '#e5486a', '#d48a00'];

function loadPurchaseGoals(): PurchaseGoal[] {
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PurchaseGoal[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    { id: 'pg-1', name: 'New Headphones', target: 4500, saved: 2200, color: '#7c5cff', emoji: '🎧' },
    { id: 'pg-2', name: 'Jaipur Trip', target: 12000, saved: 6500, color: '#1d8fe1', emoji: '✈️' },
    { id: 'pg-3', name: 'Emergency Jar', target: 20000, saved: 11500, color: '#0e9f6e', emoji: '☂️' },
  ];
}

export function MoneyPage({
  money,
  onAddExpense,
  onDeleteExpense,
  onUpdateBudget,
  onAddSavings,
}: MoneyPageProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [note, setNote] = useState('');
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(money.monthlyBudgetInr));
  const [coinDropCount, setCoinDropCount] = useState(0);
  const [jarCoinBurst, setJarCoinBurst] = useState<Record<string, number>>({});
  const [piggyCustomAmt, setPiggyCustomAmt] = useState('250');
  const [goalCustomAmt, setGoalCustomAmt] = useState<Record<string, string>>({});

  // Purchase & Savings Goals state
  const [goals, setGoals] = useState<PurchaseGoal[]>(loadPurchaseGoals);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🛍️');

  // 3 Savings Accounts state
  const [accounts, setAccounts] = useState<BankAccount[]>(loadAccounts);
  const [selectedPayAccId, setSelectedPayAccId] = useState<string>(() => loadAccounts()[0]?.id ?? 'acc-1');
  const [depositAmt, setDepositAmt] = useState('');
  const [depositAccId, setDepositAccId] = useState<string>(() => loadAccounts()[0]?.id ?? 'acc-1');
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [editAccName, setEditAccName] = useState('');
  const [editAccBal, setEditAccBal] = useState('');

  useEffect(() => {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }, [accounts]);

  // Split / Paid for someone else state + saved friend names
  const [splits, setSplits] = useState<SplitEntry[]>(loadSplits);
  const [splitPerson, setSplitPerson] = useState('');
  const [splitAmount, setSplitAmount] = useState('');
  const [splitNote, setSplitNote] = useState('');
  const [splitFilter, setSplitFilter] = useState<'pending' | 'settled' | 'all'>('pending');

  // Inline split inside Log Expense form
  const [enableInlineSplit, setEnableInlineSplit] = useState(false);
  const [includeMe, setIncludeMe] = useState(true);
  const [splitMembers, setSplitMembers] = useState<string[]>([]);
  const [memberInput, setMemberInput] = useState('');
  const [savedNames, setSavedNames] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('plankaro_split_names_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('plankaro_split_names_v1', JSON.stringify(savedNames));
  }, [savedNames]);

  useEffect(() => {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem(SPLITS_KEY, JSON.stringify(splits));
  }, [splits]);

  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const monthPrefix = todayKey.slice(0, 7);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);

  const monthExpenses = useMemo(
    () => money.expenses.filter((e) => e.date.startsWith(monthPrefix)),
    [money.expenses, monthPrefix],
  );
  const todaySpent = useMemo(
    () =>
      money.expenses
        .filter((e) => e.date === todayKey)
        .reduce((sum, e) => sum + e.amountInr, 0),
    [money.expenses, todayKey],
  );
  const grossMonthSpent = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amountInr, 0),
    [monthExpenses],
  );
  // Any split reimbursed THIS month reduces your Net Monthly Spend automatically!
  const monthReimbursed = useMemo(
    () =>
      splits
        .filter((s) => s.settled && s.date.startsWith(monthPrefix))
        .reduce((sum, s) => sum + s.amount, 0),
    [splits, monthPrefix],
  );
  const monthSpent = Math.max(0, grossMonthSpent - monthReimbursed);
  const totalAccountsBalance = useMemo(
    () => accounts.reduce((sum, a) => sum + a.balance, 0),
    [accounts],
  );

  const remaining = money.monthlyBudgetInr - monthSpent;
  const safePerDay = Math.floor(remaining / daysLeft);
  const spentPct = Math.min(
    100,
    Math.round((monthSpent / Math.max(1, money.monthlyBudgetInr)) * 100),
  );
  const isOver = remaining < 0;
  const isTight = !isOver && spentPct >= 80;

  const savingsPct = Math.min(
    100,
    Math.round((money.savingsCurrentInr / Math.max(1, money.savingsGoalInr)) * 100),
  );

  // Last 6 months expense chart data (current month live from real state!)
  const sixMonthData = useMemo(() => {
    const out: { month: string; spent: number; budget: number; isCurr: boolean }[] = [];
    const baseRatios = [0.76, 0.92, 0.68, 0.84, 0.72];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      const realTotal = money.expenses
        .filter((e) => e.date.startsWith(prefix))
        .reduce((sum, e) => sum + e.amountInr, 0);
      const isCurr = i === 0;
      const spent = isCurr
        ? monthSpent
        : realTotal > 0
          ? realTotal
          : Math.round(money.monthlyBudgetInr * baseRatios[5 - i]);
      out.push({ month: label, spent, budget: money.monthlyBudgetInr, isCurr });
    }
    return out;
  }, [money.expenses, money.monthlyBudgetInr, monthSpent, now]);

  const sixMonthAvg = Math.round(
    sixMonthData.reduce((s, m) => s + m.spent, 0) / Math.max(1, sixMonthData.length),
  );

  const categoryTotals = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    for (const e of monthExpenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amountInr);
    }
    return CATEGORIES.map((c) => ({ ...c, total: map.get(c.key) ?? 0 }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses]);

  const addMemberChip = (rawName: string) => {
    const clean = rawName.trim();
    if (!clean) return;
    setSplitMembers((prev) =>
      prev.some((n) => n.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean],
    );
    setSavedNames((prev) =>
      prev.some((n) => n.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean],
    );
    setMemberInput('');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseFloat(amount);
    if (!Number.isFinite(val) || val <= 0) return;
    const roundedTotal = Math.round(val);
    const expenseNote = note.trim() || CATEGORIES.find((c) => c.key === category)?.label || 'Expense';

    // Always log the FULL expense you paid (leaves your account accurately)
    onAddExpense({
      date: todayKey,
      amountInr: roundedTotal,
      category,
      note:
        enableInlineSplit && splitMembers.length > 0
          ? `${expenseNote} (split w/ ${splitMembers.join(', ')})`
          : expenseNote,
    });

    // Deduct full paid amount from the selected savings account
    setAccounts((prev) =>
      prev.map((a) =>
        a.id === selectedPayAccId ? { ...a, balance: Math.max(0, a.balance - roundedTotal) } : a,
      ),
    );

    // Automatically create equal-share split reminders linked to that account
    if (enableInlineSplit && splitMembers.length > 0) {
      const headcount = splitMembers.length + (includeMe ? 1 : 0);
      const perPerson = Math.round(roundedTotal / Math.max(1, headcount));
      const newEntries: SplitEntry[] = splitMembers.map((person) => ({
        id: crypto.randomUUID(),
        person,
        amount: perPerson,
        note: `${expenseNote} (${roundedTotal.toLocaleString('en-IN')} ÷ ${headcount})`,
        date: todayKey,
        settled: false,
        accountId: selectedPayAccId,
      }));
      setSplits((prev) => [...newEntries, ...prev]);
      setSavedNames((prev) => {
        const merged = [...prev];
        for (const m of splitMembers) {
          if (!merged.some((n) => n.toLowerCase() === m.toLowerCase())) merged.push(m);
        }
        return merged;
      });
    }

    setAmount('');
    setNote('');
    setSplitMembers([]);
    setMemberInput('');
    setEnableInlineSplit(false);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseInt(budgetDraft, 10);
    if (!Number.isNaN(val) && val > 0) onUpdateBudget(val);
    setEditingBudget(false);
  };

  const triggerSavings = (amt: number) => {
    onAddSavings(amt);
    setCoinDropCount((c) => c + 1);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number.parseInt(goalTarget, 10);
    if (!goalName.trim() || !Number.isFinite(target) || target <= 0) return;
    setGoals((prev) => [
      {
        id: crypto.randomUUID(),
        name: goalName.trim(),
        target,
        saved: 0,
        color: JAR_COLORS[prev.length % JAR_COLORS.length],
        emoji: goalEmoji.trim() || '🎯',
      },
      ...prev,
    ]);
    setGoalName('');
    setGoalTarget('');
    setShowAddGoal(false);
  };

  const handleTopUpGoal = (id: string, delta: number) => {
    setCoinDropCount((c) => c + 1);
    if (delta > 0) {
      setJarCoinBurst((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    }
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, saved: Math.max(0, Math.min(g.target, g.saved + delta)) } : g,
      ),
    );
  };

  const pendingSplitTotal = useMemo(
    () => splits.filter((s) => !s.settled).reduce((sum, s) => sum + s.amount, 0),
    [splits],
  );
  const filteredSplits = useMemo(
    () =>
      splits.filter((s) =>
        splitFilter === 'all' ? true : splitFilter === 'pending' ? !s.settled : s.settled,
      ),
    [splits, splitFilter],
  );

  const handleAddSplit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number.parseFloat(splitAmount);
    if (!splitPerson.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setSplits((prev) => [
      {
        id: crypto.randomUUID(),
        person: splitPerson.trim(),
        amount: Math.round(amt),
        note: splitNote.trim() || 'Shared spend',
        date: todayKey,
        settled: false,
      },
      ...prev,
    ]);
    const cleanPerson = splitPerson.trim();
    setSavedNames((prev) =>
      prev.some((n) => n.toLowerCase() === cleanPerson.toLowerCase()) ? prev : [...prev, cleanPerson],
    );
    setSplitPerson('');
    setSplitAmount('');
    setSplitNote('');
  };

  return (
    <div className="animate-page-in space-y-6 pb-8">
      <PageHeroBanner
        theme="money"
        tall
        eyebrow="Finance & Spending"
        title="Money & Goals"
        subtitle="Track today's spend, last 6 months trends, drop coins into glass savings jars, and split bills via WhatsApp."
        milestones={[
          { label: 'Today', value: `₹${todaySpent.toLocaleString('en-IN')}`, pct: Math.min(100, (todaySpent / Math.max(1, money.monthlyBudgetInr / 30)) * 100) },
          { label: 'Budget used', value: `${spentPct}%`, pct: spentPct },
          { label: 'Savings goal', value: `${savingsPct}%`, pct: savingsPct },
          { label: 'Goals', value: `${goals.length}`, pct: Math.min(100, goals.length * 33) },
        ]}
      />

      {/* ROW 1: Safe-to-Spend Verdict Card with Animated Coin-Dropping Piggy Character */}
      <section className="dl-card relative overflow-hidden bg-gradient-to-br from-[#fff8e6] via-[#ffffff] to-[#fff1cc] p-6 dark:from-[#2b2210] dark:via-[#141a2e] dark:to-[#241c0d]">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <p
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isOver
                  ? 'bg-[#ffe8ee] text-[#e5486a]'
                  : isTight
                    ? 'bg-[#fff3d1] text-[#b87600]'
                    : 'bg-[#e0f6ec] text-[#0e9f6e]'
              }`}
            >
              {isOver || isTight ? <AlertCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {isOver ? 'Over monthly budget' : isTight ? 'Approaching limit' : 'Safe to spend'}
            </p>
            <p className="mt-2.5 font-serif-display text-[48px] leading-none tabular-nums text-[var(--dl-ink)] sm:text-[56px]">
              ₹{Math.abs(remaining).toLocaleString('en-IN')}
            </p>
            <p className="mt-1.5 text-sm pk-text-muted tabular-nums">
              {isOver
                ? `Over your ₹${money.monthlyBudgetInr.toLocaleString('en-IN')} monthly cap.`
                : `Left this month · Safe daily ₹${safePerDay.toLocaleString('en-IN')}/day (${daysLeft} days left)`}
            </p>
            {monthReimbursed > 0 && (
              <p className="mt-1 text-xs font-semibold text-[#0e9f6e] tabular-nums">
                Gross paid ₹{grossMonthSpent.toLocaleString('en-IN')} · Repaid ₹{monthReimbursed.toLocaleString('en-IN')} → Net ₹{monthSpent.toLocaleString('en-IN')}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="rounded-xl bg-[var(--dl-surface)] px-3.5 py-2 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider pk-text-muted">Today&apos;s spend</p>
                <p className="text-base font-bold tabular-nums">₹{todaySpent.toLocaleString('en-IN')}</p>
              </div>
              {editingBudget ? (
                <form onSubmit={handleSaveBudget} className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={budgetDraft}
                    onChange={(e) => setBudgetDraft(e.target.value)}
                    className="h-9 w-28 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#d48a00]"
                  />
                  <button type="submit" className="h-9 rounded-full bg-[#3451e8] px-3.5 text-xs font-semibold text-white">
                    Save
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft(String(money.monthlyBudgetInr));
                    setEditingBudget(true);
                  }}
                  className="rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--dl-ink-2)] hover:border-[#d48a00] hover:text-[#b87600]"
                >
                  Cap: ₹{money.monthlyBudgetInr.toLocaleString('en-IN')} · Edit
                </button>
              )}
            </div>
          </div>

          {/* Cute Animated Piggy Bank Character with Dropping Coin */}
          <div className="relative flex flex-col items-center gap-2 self-center md:self-auto">
            <div className="relative h-28 w-36">
              <AnimatePresence>
                {coinDropCount > 0 && (
                  <motion.div
                    key={coinDropCount}
                    initial={{ y: -14, opacity: 1, scale: 1 }}
                    animate={{ y: 34, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.65, ease: 'easeIn' }}
                    className="pointer-events-none absolute left-[46%] top-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#b87600] bg-[#fde047] text-[11px] font-bold text-[#92400e] shadow-sm"
                  >
                    ₹
                  </motion.div>
                )}
              </AnimatePresence>
              <svg viewBox="0 0 150 112" className="h-full w-full">
                <motion.g
                  animate={{ y: [0, -3.5, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {/* Legs */}
                  <rect x="44" y="84" width="12" height="16" rx="5" fill="#f472b6" />
                  <rect x="90" y="84" width="12" height="16" rx="5" fill="#f472b6" />
                  {/* Ears */}
                  <polygon points="48,38 56,16 68,32" fill="#f472b6" />
                  <polygon points="84,32 96,16 102,38" fill="#ec4899" />
                  {/* Body */}
                  <ellipse cx="76" cy="60" rx="44" ry="32" fill="#fb7185" />
                  <ellipse cx="76" cy="62" rx="41" ry="29" fill="#fda4af" opacity="0.45" />
                  {/* Coin slot */}
                  <rect x="66" y="32" width="20" height="4.5" rx="2" fill="#9d174d" />
                  {/* Snout */}
                  <ellipse cx="32" cy="62" rx="11" ry="9" fill="#f43f5e" />
                  <circle cx="29" cy="60" r="2" fill="#881337" />
                  <circle cx="35" cy="60" r="2" fill="#881337" />
                  {/* Happy eye */}
                  <circle cx="52" cy="51" r="3.4" fill="#1e293b" />
                  <circle cx="53" cy="50" r="1.2" fill="#ffffff" />
                  {/* Curly tail */}
                  <path d="M120 56 Q132 50 128 62 Q125 68 134 65" fill="none" stroke="#f472b6" strokeWidth="3.5" strokeLinecap="round" />
                </motion.g>
              </svg>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {[100, 250, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => triggerSavings(preset)}
                  className="rounded-full bg-[#fef3c7] px-2.5 py-1 text-[10.5px] font-bold text-[#b87600] transition-transform hover:scale-105 active:scale-95"
                >
                  +₹{preset}
                </button>
              ))}
            </div>
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const val = Number.parseInt(piggyCustomAmt, 10);
                if (Number.isFinite(val) && val > 0) {
                  triggerSavings(val);
                  setPiggyCustomAmt('');
                }
              }}
            >
              <input
                type="number"
                min="1"
                value={piggyCustomAmt}
                onChange={(e) => setPiggyCustomAmt(e.target.value)}
                placeholder="Any ₹"
                aria-label="Custom savings amount"
                className="h-8 w-24 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#d48a00]"
              />
              <button
                type="submit"
                className="h-8 rounded-full bg-[#0e1530] px-3 text-[11px] font-bold text-white transition-transform hover:scale-105 active:scale-95 dark:bg-[#4560f0]"
              >
                + Add
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ROW 1.5: 3 Editable Savings Accounts with Deposit/Income Bar */}
      <section className="dl-card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8ecff] text-[#3451e8]">
              <Building2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">Your 3 Savings Accounts</h2>
              <p className="mt-1 text-xs pk-text-muted">
                Expenses deduct automatically · Settled splits refund right back to the account.
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider pk-text-muted">Total Balance</p>
            <p className="font-serif-display text-[30px] leading-none tabular-nums text-[var(--dl-ink)]">
              ₹{totalAccountsBalance.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {accounts.map((acc) => {
            const isEditing = editingAccId === acc.id;
            return (
              <div
                key={acc.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/70 p-4"
              >
                {isEditing ? (
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const bal = Number.parseInt(editAccBal, 10);
                      setAccounts((prev) =>
                        prev.map((a) =>
                          a.id === acc.id
                            ? {
                                ...a,
                                name: editAccName.trim() || a.name,
                                balance: Number.isFinite(bal) && bal >= 0 ? bal : a.balance,
                              }
                            : a,
                        ),
                      );
                      setEditingAccId(null);
                    }}
                  >
                    <input
                      type="text"
                      value={editAccName}
                      onChange={(e) => setEditAccName(e.target.value)}
                      className="h-8 w-full rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold outline-none focus:border-[#3451e8]"
                    />
                    <input
                      type="number"
                      min="0"
                      value={editAccBal}
                      onChange={(e) => setEditAccBal(e.target.value)}
                      className="h-8 w-full rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]"
                    />
                    <div className="flex gap-1.5">
                      <button type="submit" className="h-7 flex-1 rounded-full bg-[#3451e8] text-[11px] font-bold text-white">
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingAccId(null)}
                        className="h-7 rounded-full border border-[var(--dl-line)] px-3 text-[11px] font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: acc.color }} />
                        <p className="text-xs font-bold text-[var(--dl-ink)]">{acc.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAccId(acc.id);
                          setEditAccName(acc.name);
                          setEditAccBal(String(acc.balance));
                        }}
                        className="text-[10.5px] font-semibold text-[#3451e8] hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="font-serif-display text-[32px] leading-none tabular-nums text-[var(--dl-ink)]">
                      ₹{acc.balance.toLocaleString('en-IN')}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Deposit / Income bar */}
        <form
          className="flex flex-wrap items-center gap-2 border-t border-[var(--dl-line)] pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            const val = Number.parseInt(depositAmt, 10);
            if (!Number.isFinite(val) || val <= 0) return;
            setAccounts((prev) =>
              prev.map((a) => (a.id === depositAccId ? { ...a, balance: a.balance + val } : a)),
            );
            setDepositAmt('');
            setCoinDropCount((c) => c + 1);
          }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider pk-text-muted">
            Add money / income:
          </span>
          <input
            type="number"
            min="1"
            placeholder="Amount ₹"
            value={depositAmt}
            onChange={(e) => setDepositAmt(e.target.value)}
            className="h-9 w-28 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#0e9f6e]"
          />
          <select
            value={depositAccId}
            onChange={(e) => setDepositAccId(e.target.value)}
            className="h-9 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1 rounded-full bg-[#0e9f6e] px-4 text-xs font-semibold text-white hover:bg-[#0b855c]"
          >
            <Plus className="h-3.5 w-3.5" />
            Deposit
          </button>
        </form>
      </section>

      {/* ROW 2: Six Months of Spending Smooth Area Chart + Category Donut Graph */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="dl-card p-5 sm:p-6 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e3f1ff] text-[#1d8fe1]">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Six months of spending</h2>
                <p className="mt-1 text-xs pk-text-muted tabular-nums">
                  Averaging ₹{sixMonthAvg.toLocaleString('en-IN')} a month ·{' '}
                  <span className="font-semibold text-[var(--dl-ink)]">
                    {sixMonthData[5]?.month}{' '}
                    {monthSpent <= money.monthlyBudgetInr
                      ? `is ${Math.max(0, Math.round(((money.monthlyBudgetInr - monthSpent) / Math.max(1, money.monthlyBudgetInr)) * 100))}% under`
                      : `is ${Math.round(((monthSpent - money.monthlyBudgetInr) / Math.max(1, money.monthlyBudgetInr)) * 100)}% over`}
                  </span>{' '}
                  budget
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold pk-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-gradient-to-r from-[#3451e8] to-[#a855f7]" />
                Spent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-[#e5486a]" />
                Budget
              </span>
            </div>
          </div>

          <div className="h-[245px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sixMonthData} margin={{ top: 22, right: 16, left: -4, bottom: 2 }}>
                <defs>
                  <linearGradient id="sixMonLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3451e8" />
                    <stop offset="55%" stopColor="#7c5cff" />
                    <stop offset="100%" stopColor="#b04df0" />
                  </linearGradient>
                  <linearGradient id="sixMonAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c5cff" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#7c5cff" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e4e7f1" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8a91ab', fontSize: 11.5, fontWeight: 600 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8a91ab', fontSize: 10.5 }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <ReferenceLine
                  y={money.monthlyBudgetInr}
                  stroke="#e5486a"
                  strokeDasharray="6 6"
                  strokeWidth={1.6}
                  label={{
                    value: `Budget ₹${money.monthlyBudgetInr.toLocaleString('en-IN')}`,
                    position: 'insideTopRight',
                    fill: '#e5486a',
                    fontSize: 11.5,
                    fontWeight: 700,
                    dy: -16,
                  }}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(124, 92, 255, 0.3)', strokeDasharray: '4 4' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as (typeof sixMonthData)[number];
                    const over = row.spent > row.budget;
                    return (
                      <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md">
                        <p className="font-bold text-[#0e1530]">{row.month} {row.isCurr ? '· This month' : ''}</p>
                        <p className={`mt-0.5 font-semibold ${over ? 'text-[#e5486a]' : 'text-[#7c5cff]'}`}>
                          ₹{row.spent.toLocaleString('en-IN')} spent {over ? '(over)' : ''}
                        </p>
                        <p className="text-[#4a5272]">Budget: ₹{row.budget.toLocaleString('en-IN')}</p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="spent"
                  stroke="url(#sixMonLineGrad)"
                  strokeWidth={3.5}
                  fill="url(#sixMonAreaFill)"
                  dot={(props) => {
                    const { cx, cy, payload } = props as { cx: number; cy: number; payload: { spent: number; budget: number } };
                    const over = payload.spent > payload.budget;
                    return (
                      <circle
                        key={`${cx}-${cy}`}
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill="#ffffff"
                        stroke={over ? '#e5486a' : '#7c5cff'}
                        strokeWidth={3}
                      />
                    );
                  }}
                  activeDot={{ r: 8, fill: '#ffffff', stroke: '#3451e8', strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="dl-card flex flex-col justify-between p-5 sm:p-6 xl:col-span-5">
          <h2 className="font-serif-display text-[24px] leading-none">Where this month went</h2>
          {categoryTotals.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-10 text-xs pk-text-muted">
              No expenses logged this month.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
              <div className="relative h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload as { label: string; total: number };
                        const pct = Math.round((row.total / Math.max(1, monthSpent)) * 100);
                        return (
                          <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-1.5 text-xs shadow-lg">
                            <p className="font-bold text-[#0e1530]">{row.label}</p>
                            <p className="font-semibold text-[#3451e8]">
                              ₹{row.total.toLocaleString('en-IN')} ({pct}%)
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Pie
                      data={categoryTotals}
                      dataKey="total"
                      nameKey="label"
                      innerRadius={52}
                      outerRadius={74}
                      paddingAngle={4}
                      cornerRadius={8}
                      stroke="none"
                    >
                      {categoryTotals.map((c) => (
                        <Cell key={c.key} fill={c.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-semibold uppercase tracking-wider pk-text-muted">
                    Spent
                  </span>
                  <span className="font-serif-display text-xl leading-none tabular-nums">
                    ₹{monthSpent.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 space-y-2">
                {categoryTotals.map((c) => {
                  const pct = Math.round((c.total / Math.max(1, monthSpent)) * 100);
                  return (
                    <div key={c.key} className="flex items-center justify-between text-xs font-medium tabular-nums">
                      <span className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        {c.label}
                      </span>
                      <span className="pk-text-muted">
                        ₹{c.total.toLocaleString('en-IN')} · {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ROW 3: Interactive Purchase & Savings Goals Jars */}
      <section className="dl-card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">Purchase &amp; Savings Goals</h2>
              <p className="mt-1 text-xs pk-text-muted">
                Add things you want to buy or save for — fill each glass jar as you go.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddGoal((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#3451e8] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2238c2]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Purchase Goal
          </button>
        </div>

        <AnimatePresence>
          {showAddGoal && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAddGoal}
              className="grid gap-2.5 overflow-hidden rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-4 sm:grid-cols-12"
            >
              <input
                type="text"
                value={goalEmoji}
                onChange={(e) => setGoalEmoji(e.target.value)}
                aria-label="Goal emoji"
                className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-center text-base sm:col-span-1"
              />
              <input
                type="text"
                placeholder="What do you want to buy? (e.g. Watch, Laptop)"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8] sm:col-span-5"
              />
              <input
                type="number"
                min="1"
                placeholder="Target ₹"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs tabular-nums outline-none focus:border-[#3451e8] sm:col-span-3"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#0e9f6e] px-4 text-xs font-semibold text-white hover:bg-[#0b855c] sm:col-span-3"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Create Jar
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
            const coinCount = Math.min(9, Math.max(0, Math.round((pct / 100) * 9)));
            const burstTick = jarCoinBurst[g.id] ?? 0;
            return (
              <div
                key={g.id}
                className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-[var(--dl-line)] bg-gradient-to-b from-[var(--dl-surface)] to-[var(--dl-surface-2)] p-4 transition-all hover:border-[#cfd5e6]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--dl-surface-2)] text-lg shadow-sm">
                      {g.emoji}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[var(--dl-ink)]">{g.name}</p>
                      <p className="text-[11px] pk-text-muted tabular-nums">
                        ₹{g.saved.toLocaleString('en-IN')} / ₹{g.target.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGoals((prev) => prev.filter((x) => x.id !== g.id))}
                    aria-label={`Delete ${g.name}`}
                    className="rounded-lg p-1 text-[var(--dl-ink-3)] opacity-60 hover:text-[#e5486a] hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Illustrated Glass Savings Jar with Soft Pastel Stage, Tilted Label & Shake on Hover! */}
                <div
                  className="relative flex flex-col items-center justify-center rounded-2xl py-3"
                  style={{
                    background: `linear-gradient(180deg, ${g.color}14 0%, ${g.color}24 100%)`,
                  }}
                >
                  <AnimatePresence>
                    {burstTick > 0 && (
                      <motion.div
                        key={burstTick}
                        initial={{ y: -12, opacity: 1, scale: 1.05 }}
                        animate={{ y: 66, opacity: 0, scale: 0.7 }}
                        transition={{ duration: 0.62, ease: 'easeIn' }}
                        className="pointer-events-none absolute top-1 z-20 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#b87600] bg-[#fde047] text-[10px] font-extrabold text-[#92400e] shadow-sm"
                      >
                        ₹
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <motion.div
                    whileHover={{ rotate: [0, -5, 5, -3.5, 3.5, 0], scale: 1.04 }}
                    transition={{ duration: 0.55, ease: 'easeInOut' }}
                    className="cursor-pointer"
                    onClick={() => handleTopUpGoal(g.id, 100)}
                    title="Hover to shake · tap to drop +₹100!"
                  >
                    <svg viewBox="0 0 120 132" className="h-[138px] w-[124px] drop-shadow-sm">
                      <defs>
                        <clipPath id={`jarClip-${g.id}`}>
                          <rect x="22" y="28" width="76" height="94" rx="22" />
                        </clipPath>
                      </defs>
                      {/* Colored matching lid */}
                      <rect x="28" y="8" width="64" height="14" rx="5" fill={g.color} />
                      <rect x="33" y="20" width="54" height="10" rx="3" fill="#e2e8f0" />
                      {/* Glass jar body */}
                      <rect
                        x="22"
                        y="28"
                        width="76"
                        height="94"
                        rx="22"
                        fill="rgba(255,255,255,0.88)"
                        stroke="#cbd5e1"
                        strokeWidth="2.5"
                      />
                      {/* Liquid fill + oval gold coins */}
                      <g clipPath={`url(#jarClip-${g.id})`}>
                        <rect
                          x="18"
                          y={28 + (1 - pct / 100) * 94}
                          width="84"
                          height="102"
                          fill={g.color}
                          opacity="0.72"
                          style={{ transition: 'y 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                        />
                        {/* Soft surface wave crest */}
                        <path
                          d={`M18 ${28 + (1 - pct / 100) * 94} Q42 ${24 + (1 - pct / 100) * 94} 60 ${28 + (1 - pct / 100) * 94} T102 ${28 + (1 - pct / 100) * 94}`}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                          opacity="0.45"
                        />
                        {/* Stacked oval gold coins inside the jar */}
                        {Array.from({ length: coinCount }, (_, ci) => {
                          const row = Math.floor(ci / 3);
                          const col = ci % 3;
                          const cx = 39 + col * 21 + (row % 2 === 0 ? 0 : 2);
                          const cy = 112 - row * 9;
                          return (
                            <motion.g
                              key={ci}
                              initial={{ scale: 0, y: -12 }}
                              animate={{ scale: 1, y: 0 }}
                              transition={{ type: 'spring', stiffness: 280, damping: 20, delay: ci * 0.03 }}
                            >
                              <ellipse cx={cx} cy={cy} rx="10" ry="4.5" fill="#facc15" stroke="#b45309" strokeWidth="1" />
                              <ellipse cx={cx} cy={cy - 1} rx="7.5" ry="2.5" fill="#fef08a" opacity="0.7" />
                            </motion.g>
                          );
                        })}
                      </g>
                      {/* Tilted white sticker label right on the glass */}
                      <g transform="translate(60, 74) rotate(-5)">
                        <rect x="-28" y="-16" width="56" height="32" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                        <text x="0" y="-2" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0e1530">
                          ₹{g.saved.toLocaleString('en-IN')}
                        </text>
                        <text x="0" y="9" textAnchor="middle" fontSize="7.2" fontWeight="600" fill="#64748b">
                          of ₹{g.target.toLocaleString('en-IN')}
                        </text>
                      </g>
                      {/* Specular glass reflection */}
                      <line x1="33" y1="42" x2="33" y2="104" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" opacity="0.72" />
                    </svg>
                  </motion.div>
                </div>

                {/* Thin crisp progress bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span style={{ color: g.color }}>{pct}% saved</span>
                    <span className="pk-text-muted tabular-nums">
                      {pct >= 100 ? 'Ready to buy! 🎉' : `₹${(g.target - g.saved).toLocaleString('en-IN')} left`}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-line)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: g.color }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex gap-1.5">
                    {[100, 250, 500, 1000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleTopUpGoal(g.id, preset)}
                        className="h-7 flex-1 rounded-full bg-[var(--dl-surface)] text-[10.5px] font-bold text-[var(--dl-ink)] shadow-sm transition-colors hover:bg-[#e8ecff] hover:text-[#3451e8]"
                      >
                        +₹{preset}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      placeholder="Custom ₹"
                      value={goalCustomAmt[g.id] ?? ''}
                      onChange={(e) =>
                        setGoalCustomAmt((prev) => ({ ...prev, [g.id]: e.target.value }))
                      }
                      aria-label={`Custom amount for ${g.name}`}
                      className="h-8 min-w-0 flex-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = Number.parseInt(goalCustomAmt[g.id] ?? '', 10);
                        if (Number.isFinite(val) && val > 0) {
                          handleTopUpGoal(g.id, val);
                          setGoalCustomAmt((prev) => ({ ...prev, [g.id]: '' }));
                        }
                      }}
                      className="h-8 rounded-full px-3 text-[11px] font-bold text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
                      style={{ backgroundColor: g.color }}
                    >
                      + Add
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const val = Number.parseInt(goalCustomAmt[g.id] ?? '', 10);
                        if (Number.isFinite(val) && val > 0) {
                          handleTopUpGoal(g.id, -val);
                          setGoalCustomAmt((prev) => ({ ...prev, [g.id]: '' }));
                        }
                      }}
                      className="h-8 rounded-full bg-[#ffe8ee] px-2.5 text-[11px] font-bold text-[#e5486a] transition-colors hover:bg-[#ffd4df]"
                    >
                      −
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ROW 4: Colorful Split / Paid for Someone Else Tracker with WhatsApp Share! */}
      <section className="dl-card space-y-4 bg-gradient-to-br from-[#fff5fa] via-[var(--dl-surface)] to-[#f5f3ff] p-5 sm:p-6 dark:from-[#2a1728] dark:via-[#141a2e] dark:to-[#1e1b38]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffe6f3] text-[#e0559b]">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">Split &amp; Paid for Friends</h2>
              <p className="mt-1 text-xs pk-text-muted">
                Log money spent for someone else so you always remember who owes you back.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#ffe8ee] px-3 py-1 text-xs font-bold text-[#e5486a] tabular-nums">
              ₹{pendingSplitTotal.toLocaleString('en-IN')} owed to you
            </span>
            <div className="inline-flex rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-0.5 text-[11px] font-semibold">
              {(['pending', 'settled', 'all'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSplitFilter(f)}
                  className={`rounded-full px-2.5 py-1 capitalize transition-colors ${
                    splitFilter === f
                      ? 'bg-[var(--dl-surface)] text-[var(--dl-ink)] shadow-sm'
                      : 'text-[var(--dl-ink-3)] hover:text-[var(--dl-ink)]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleAddSplit} className="grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            placeholder="Person name (e.g. Aarav)"
            value={splitPerson}
            onChange={(e) => setSplitPerson(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-medium outline-none focus:border-[#e0559b] sm:col-span-3"
          />
          <input
            type="number"
            min="1"
            placeholder="Amount ₹"
            value={splitAmount}
            onChange={(e) => setSplitAmount(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#e0559b] sm:col-span-2"
          />
          <input
            type="text"
            placeholder="For what? (e.g. Dinner, Cab, Tickets)"
            value={splitNote}
            onChange={(e) => setSplitNote(e.target.value)}
            className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#e0559b] sm:col-span-5"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#e0559b] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#c84386] sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Split
          </button>
        </form>

        {filteredSplits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--dl-line)] p-6 text-center text-xs pk-text-muted">
            {splitFilter === 'pending'
              ? 'All settled up! Nobody owes you anything right now.'
              : 'No splits in this view yet.'}
          </div>
        ) : (
          <div className="divide-y divide-[var(--dl-line)]">
            {filteredSplits.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                      s.settled ? 'bg-[#0e9f6e]' : 'bg-[#e0559b]'
                    }`}
                  >
                    {s.settled ? <Check className="h-4 w-4 stroke-[3]" /> : s.person.slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <p className={`text-sm font-semibold ${s.settled ? 'text-[var(--dl-ink-3)] line-through' : 'text-[var(--dl-ink)]'}`}>
                      {s.person}
                    </p>
                    <p className="text-[11px] pk-text-muted">
                      {s.note} · {s.date}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-sm font-bold tabular-nums ${s.settled ? 'text-[#0e9f6e] line-through' : 'text-[var(--dl-ink)]'}`}>
                    ₹{s.amount.toLocaleString('en-IN')}
                  </span>
                  {!s.settled && (
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Hey ${s.person}! Friendly reminder — ₹${s.amount.toLocaleString('en-IN')} is pending for ${s.note}. Let me know once you send it 😊`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      title={`Remind ${s.person} on WhatsApp`}
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-[#25D366] px-3 text-[11px] font-bold text-white shadow-sm transition-transform hover:scale-105 hover:bg-[#1fb85a]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const targetAccId = s.accountId ?? accounts[0]?.id;
                      const delta = s.settled ? -s.amount : s.amount;
                      if (targetAccId) {
                        setAccounts((prev) =>
                          prev.map((a) =>
                            a.id === targetAccId
                              ? { ...a, balance: Math.max(0, a.balance + delta) }
                              : a,
                          ),
                        );
                      }
                      setSplits((prev) =>
                        prev.map((x) => (x.id === s.id ? { ...x, settled: !x.settled } : x)),
                      );
                    }}
                    className={`h-8 rounded-full px-3 text-[11px] font-semibold transition-colors ${
                      s.settled
                        ? 'bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
                        : 'bg-[#e0f6ec] text-[#0e9f6e] hover:bg-[#c6efd9]'
                    }`}
                  >
                    {s.settled ? 'Undo' : 'Mark settled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplits((prev) => prev.filter((x) => x.id !== s.id))}
                    aria-label={`Delete split with ${s.person}`}
                    className="rounded-lg p-1.5 text-[var(--dl-ink-3)] hover:text-[#e5486a]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ROW 5: Log Expense + Recent Expenses */}
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={handleAdd} className="dl-card space-y-3 bg-gradient-to-br from-[#f0f7ff] via-[var(--dl-surface)] to-[#ecfdf5] p-5 dark:from-[#13223b] dark:via-[#141a2e] dark:to-[#112922]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-display flex items-center gap-2 text-[22px] leading-none">
              <PiggyBank className="h-4 w-4 text-[#0e9f6e]" />
              Log Expense
            </h2>
            <button
              type="button"
              onClick={() => setEnableInlineSplit((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-colors ${
                enableInlineSplit
                  ? 'bg-[#e0559b] text-white'
                  : 'border border-[var(--dl-line)] bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:border-[#e0559b] hover:text-[#e0559b]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              {enableInlineSplit ? 'Split ON' : 'Split equally'}
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="number"
              min="1"
              placeholder="Amount ₹ (e.g. 2000)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none focus:border-[#3451e8]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              value={selectedPayAccId}
              onChange={(e) => setSelectedPayAccId(e.target.value)}
              aria-label="Paid from account"
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none focus:border-[#3451e8]"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Note (e.g. Dinner)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8]"
            />
          </div>

          <AnimatePresence>
            {enableInlineSplit && (() => {
              const totalAmt = Number.parseFloat(amount) || 0;
              const headcount = splitMembers.length + (includeMe ? 1 : 0);
              const perPerson = headcount > 0 ? Math.round(totalAmt / headcount) : 0;
              const suggestions = savedNames.filter(
                (n) =>
                  !splitMembers.some((m) => m.toLowerCase() === n.toLowerCase()) &&
                  n.toLowerCase().includes(memberInput.trim().toLowerCase()),
              );

              return (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2.5 overflow-hidden rounded-2xl border border-[#f5c2dc] bg-[#fff5fa] p-3.5 dark:border-[#e0559b]/30 dark:bg-[#2a1728]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#e0559b]">
                      Split people (full ₹{Math.round(totalAmt).toLocaleString('en-IN')} stays in your expense)
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[var(--dl-ink-2)]">
                      <input
                        type="checkbox"
                        checked={includeMe}
                        onChange={(e) => setIncludeMe(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#e0559b]"
                      />
                      Include me
                    </label>
                  </div>

                  {/* Selected member chips */}
                  {splitMembers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {includeMe && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8ecff] px-2.5 py-1 text-[11px] font-bold text-[#3451e8]">
                          You · ₹{perPerson}
                        </span>
                      )}
                      {splitMembers.map((person) => (
                        <button
                          key={person}
                          type="button"
                          onClick={() =>
                            setSplitMembers((prev) => prev.filter((p) => p !== person))
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-[#e0559b] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c84386]"
                          title="Remove person"
                        >
                          {person} · ₹{perPerson} ×
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Add name input */}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Type friend's name & press Enter…"
                      value={memberInput}
                      onChange={(e) => setMemberInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addMemberChip(memberInput);
                        }
                      }}
                      className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#e0559b]"
                    />
                    <button
                      type="button"
                      onClick={() => addMemberChip(memberInput)}
                      className="h-9 rounded-full bg-[#e0559b] px-3 text-xs font-bold text-white hover:bg-[#c84386]"
                    >
                      + Add
                    </button>
                  </div>

                  {/* Saved name autocomplete suggestion chips */}
                  {suggestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider pk-text-muted">
                        Saved:
                      </span>
                      {suggestions.slice(0, 8).map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => addMemberChip(name)}
                          className="rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dl-ink)] hover:border-[#e0559b] hover:text-[#e0559b]"
                        >
                          + {name}
                        </button>
                      ))}
                    </div>
                  )}

                  {totalAmt > 0 && splitMembers.length > 0 && (
                    <p className="text-[11px] font-semibold text-[#b53277] dark:text-[#f5a0cd]">
                      ₹{Math.round(totalAmt).toLocaleString('en-IN')} ÷ {headcount} people = ₹
                      {perPerson.toLocaleString('en-IN')} each (₹
                      {(perPerson * splitMembers.length).toLocaleString('en-IN')} auto-added to Splits)
                    </p>
                  )}
                </motion.div>
              );
            })()}
          </AnimatePresence>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#3451e8] px-5 text-xs font-semibold text-white hover:bg-[#2238c2]"
            >
              <Plus className="h-4 w-4" />
              {enableInlineSplit && splitMembers.length > 0 ? 'Add Expense & Split' : 'Add Expense'}
            </button>
          </div>
        </form>

        <section className="dl-card overflow-hidden">
          <h2 className="border-b border-[var(--dl-line)] px-5 py-3.5 font-serif-display text-[22px] leading-none">
            Recent Expenses
          </h2>
          {money.expenses.length === 0 ? (
            <p className="p-5 text-xs pk-text-muted">Nothing logged yet.</p>
          ) : (
            <div className="divide-y divide-[var(--dl-line)]">
              {money.expenses.slice(0, 6).map((exp) => (
                <div key={exp.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium">{exp.note}</p>
                    <p className="text-[11px] capitalize pk-text-muted">
                      {exp.category} · {exp.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums">
                      ₹{exp.amountInr.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label="Delete expense"
                      className="rounded-lg p-1 text-[#8E8E93] hover:text-[#e5486a]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
