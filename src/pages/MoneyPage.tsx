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
import { ShareCardModal, type ShareCardPayload } from '../components/ShareCardModal';
import { SavingsJar, type PurchaseGoal } from '../components/planner/SavingsJar';
import { getLocalDateKey } from '../lib/schedule';
import type { Expense, ExpenseCategory, MoneyState } from '../types';

interface MoneyPageProps {
  money: MoneyState;
  onAddExpense: (exp: Omit<Expense, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateBudget: (monthlyBudgetInr: number) => void;
  onAddSavings: (amountInr: number) => void;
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
const NAMES_KEY = 'plankaro_split_names_v1';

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

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as T;
      return parsed;
    }
  } catch {
    // ignore
  }
  return fallback;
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
  const [hoveredCat, setHoveredCat] = useState<ExpenseCategory | null>(null);
  const [piggyCustomAmt, setPiggyCustomAmt] = useState('250');
  const [goalCustomAmt, setGoalCustomAmt] = useState<Record<string, string>>({});

  // Purchase & Savings Goals
  const [goals, setGoals] = useState<PurchaseGoal[]>(() =>
    loadJson<PurchaseGoal[]>(GOALS_KEY, [
      { id: 'pg-1', name: 'New Headphones', target: 4500, saved: 2200, color: '#7c5cff', emoji: '🎧' },
      { id: 'pg-2', name: 'Jaipur Trip', target: 12000, saved: 6500, color: '#1d8fe1', emoji: '✈️' },
      { id: 'pg-3', name: 'Emergency Jar', target: 20000, saved: 11500, color: '#0e9f6e', emoji: '☂️' },
    ]),
  );
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalEmoji, setGoalEmoji] = useState('🛍️');

  // 3 Savings Accounts
  const [accounts, setAccounts] = useState<BankAccount[]>(() =>
    loadJson<BankAccount[]>(ACCOUNTS_KEY, [
      { id: 'acc-1', name: 'Primary Savings', balance: 15000, color: '#3451e8' },
      { id: 'acc-2', name: 'UPI / Everyday', balance: 5000, color: '#0e9f6e' },
      { id: 'acc-3', name: 'Emergency Savings', balance: 25000, color: '#7c5cff' },
    ]),
  );
  const [selectedPayAccId, setSelectedPayAccId] = useState<string>(accounts[0]?.id ?? 'acc-1');
  const [depositAmt, setDepositAmt] = useState('');
  const [depositAccId, setDepositAccId] = useState<string>(accounts[0]?.id ?? 'acc-1');
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [editAccName, setEditAccName] = useState('');
  const [editAccBal, setEditAccBal] = useState('');

  // Split & Paid for Friends + inline split + saved friend names
  const [splits, setSplits] = useState<SplitEntry[]>(() => loadJson<SplitEntry[]>(SPLITS_KEY, []));
  const [splitPerson, setSplitPerson] = useState('');
  const [splitAmount, setSplitAmount] = useState('');
  const [splitNote, setSplitNote] = useState('');
  const [splitFilter, setSplitFilter] = useState<'pending' | 'settled' | 'all'>('pending');
  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);
  const [enableInlineSplit, setEnableInlineSplit] = useState(false);
  const [includeMe, setIncludeMe] = useState(true);
  const [splitMembers, setSplitMembers] = useState<string[]>([]);
  const [memberInput, setMemberInput] = useState('');
  const [savedNames, setSavedNames] = useState<string[]>(() => loadJson<string[]>(NAMES_KEY, []));

  useEffect(() => localStorage.setItem(GOALS_KEY, JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)), [accounts]);
  useEffect(() => localStorage.setItem(SPLITS_KEY, JSON.stringify(splits)), [splits]);
  useEffect(() => localStorage.setItem(NAMES_KEY, JSON.stringify(savedNames)), [savedNames]);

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
    () => money.expenses.filter((e) => e.date === todayKey).reduce((s, e) => s + e.amountInr, 0),
    [money.expenses, todayKey],
  );
  const grossMonthSpent = useMemo(
    () => monthExpenses.reduce((s, e) => s + e.amountInr, 0),
    [monthExpenses],
  );
  const monthReimbursed = useMemo(
    () =>
      splits
        .filter((s) => s.settled && s.date.startsWith(monthPrefix))
        .reduce((s, e) => s + e.amount, 0),
    [splits, monthPrefix],
  );
  const monthSpent = Math.max(0, grossMonthSpent - monthReimbursed);
  const totalAccountsBalance = useMemo(() => accounts.reduce((s, a) => s + a.balance, 0), [accounts]);

  const remaining = money.monthlyBudgetInr - monthSpent;
  const safePerDay = Math.floor(remaining / daysLeft);
  const spentPct = Math.min(100, Math.round((monthSpent / Math.max(1, money.monthlyBudgetInr)) * 100));
  const isOver = remaining < 0;
  const isTight = !isOver && spentPct >= 80;
  const savingsPct = Math.min(
    100,
    Math.round((money.savingsCurrentInr / Math.max(1, money.savingsGoalInr)) * 100),
  );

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

  const rememberName = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setSavedNames((prev) =>
      prev.some((n) => n.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean],
    );
  };

  const addMemberChip = (rawName: string) => {
    const clean = rawName.trim();
    if (!clean) return;
    setSplitMembers((prev) =>
      prev.some((n) => n.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean],
    );
    rememberName(clean);
    setMemberInput('');
  };

  const triggerSavings = (amt: number) => {
    onAddSavings(amt);
    setCoinDropCount((c) => c + 1);
  };

  const handleTopUpGoal = (id: string, delta: number) => {
    setCoinDropCount((c) => c + 1);
    if (delta > 0) setJarCoinBurst((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id ? { ...g, saved: Math.max(0, Math.min(g.target, g.saved + delta)) } : g,
      ),
    );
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

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseFloat(amount);
    if (!Number.isFinite(val) || val <= 0) return;
    const roundedTotal = Math.round(val);
    const expenseNote = note.trim() || CATEGORIES.find((c) => c.key === category)?.label || 'Expense';

    onAddExpense({
      date: todayKey,
      amountInr: roundedTotal,
      category,
      note:
        enableInlineSplit && splitMembers.length > 0
          ? `${expenseNote} (split w/ ${splitMembers.join(', ')})`
          : expenseNote,
    });

    setAccounts((prev) =>
      prev.map((a) =>
        a.id === selectedPayAccId ? { ...a, balance: Math.max(0, a.balance - roundedTotal) } : a,
      ),
    );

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
      splitMembers.forEach(rememberName);
    }

    setAmount('');
    setNote('');
    setSplitMembers([]);
    setMemberInput('');
    setEnableInlineSplit(false);
  };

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
        accountId: selectedPayAccId,
      },
      ...prev,
    ]);
    rememberName(splitPerson);
    setSplitPerson('');
    setSplitAmount('');
    setSplitNote('');
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseInt(budgetDraft, 10);
    if (!Number.isNaN(val) && val > 0) onUpdateBudget(val);
    setEditingBudget(false);
  };

  return (
    <div className="animate-page-in space-y-6 pb-8">
      <PageHeroBanner
        theme="money"
        tall
        eyebrow="Finance & Spending"
        title="Money & Goals"
        subtitle="Track today's spend, 3 savings accounts, shaking glass coin jars, and split bills via WhatsApp."
        milestones={[
          { label: 'Today', value: `₹${todaySpent.toLocaleString('en-IN')}`, pct: Math.min(100, (todaySpent / Math.max(1, money.monthlyBudgetInr / 30)) * 100) },
          { label: 'Spent so far', value: `${spentPct}%`, pct: spentPct },
          { label: 'Savings goal', value: `${savingsPct}%`, pct: savingsPct },
          { label: 'Accounts', value: `₹${(totalAccountsBalance / 1000).toFixed(1)}k`, pct: 100 },
        ]}
      />

      {/* ROW 1: Safe-to-Spend Verdict + Animated Piggy Bank */}
      <section className="dl-card relative overflow-hidden bg-gradient-to-br from-[#fff8e6] via-[#ffffff] to-[#fff1cc] p-6 dark:from-[#2b2210] dark:via-[#141a2e] dark:to-[#241c0d]">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <p
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isOver ? 'bg-[#ffe8ee] text-[#e5486a]' : isTight ? 'bg-[#fff3d1] text-[#b87600]' : 'bg-[#e0f6ec] text-[#0e9f6e]'
              }`}
            >
              {isOver || isTight ? <AlertCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {isOver ? 'Spent over budget' : isTight ? 'Almost at budget' : 'Left to spend'}
            </p>
            <p className="mt-2.5 font-serif-display text-[48px] leading-none tabular-nums text-[var(--dl-ink)] sm:text-[56px]">
              ₹{Math.abs(remaining).toLocaleString('en-IN')}
            </p>
            <p className="mt-1.5 text-sm pk-text-muted tabular-nums">
              {isOver
                ? `Over your ₹${money.monthlyBudgetInr.toLocaleString('en-IN')} monthly budget.`
                : `Left this month · About ₹${safePerDay.toLocaleString('en-IN')}/day (${daysLeft} days left)`}
            </p>
            {monthReimbursed > 0 && (
              <p className="mt-1 text-xs font-semibold text-[#0e9f6e] tabular-nums">
                You paid ₹{grossMonthSpent.toLocaleString('en-IN')} · Friends paid back ₹{monthReimbursed.toLocaleString('en-IN')} → Your real spend ₹{monthSpent.toLocaleString('en-IN')}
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
                  Budget: ₹{money.monthlyBudgetInr.toLocaleString('en-IN')} · Edit
                </button>
              )}
            </div>
          </div>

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
                <motion.g animate={{ y: [0, -3.5, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}>
                  <rect x="44" y="84" width="12" height="16" rx="5" fill="#f472b6" />
                  <rect x="90" y="84" width="12" height="16" rx="5" fill="#f472b6" />
                  <polygon points="48,38 56,16 68,32" fill="#f472b6" />
                  <polygon points="84,32 96,16 102,38" fill="#ec4899" />
                  <ellipse cx="76" cy="60" rx="44" ry="32" fill="#fb7185" />
                  <ellipse cx="76" cy="62" rx="41" ry="29" fill="#fda4af" opacity="0.45" />
                  <rect x="66" y="32" width="20" height="4.5" rx="2" fill="#9d174d" />
                  <ellipse cx="32" cy="62" rx="11" ry="9" fill="#f43f5e" />
                  <circle cx="29" cy="60" r="2" fill="#881337" />
                  <circle cx="35" cy="60" r="2" fill="#881337" />
                  <circle cx="52" cy="51" r="3.4" fill="#1e293b" />
                  <circle cx="53" cy="50" r="1.2" fill="#ffffff" />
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
                  className="rounded-full bg-[#fef3c7] px-2.5 py-1 text-[10.5px] font-bold text-[#b87600] hover:scale-105 active:scale-95"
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
                className="h-8 rounded-full bg-[#0e1530] px-3 text-[11px] font-bold text-white hover:scale-105 active:scale-95 dark:bg-[#4560f0]"
              >
                + Add
              </button>
            </form>
          </div>
        </div>
      </section>

      <ShareCardModal payload={sharePayload} onClose={() => setSharePayload(null)} />

      {/* ROW 2: 3 Editable Savings Accounts */}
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
            <p className="font-serif-display text-[30px] leading-none tabular-nums">
              ₹{totalAccountsBalance.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {accounts.map((acc) => {
            const isEditing = editingAccId === acc.id;
            return (
              <div key={acc.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/70 p-4">
                {isEditing ? (
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const bal = Number.parseInt(editAccBal, 10);
                      setAccounts((prev) =>
                        prev.map((a) =>
                          a.id === acc.id
                            ? { ...a, name: editAccName.trim() || a.name, balance: Number.isFinite(bal) && bal >= 0 ? bal : a.balance }
                            : a,
                        ),
                      );
                      setEditingAccId(null);
                    }}
                  >
                    <input type="text" value={editAccName} onChange={(e) => setEditAccName(e.target.value)} className="h-8 w-full rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold outline-none" />
                    <input type="number" min="0" value={editAccBal} onChange={(e) => setEditAccBal(e.target.value)} className="h-8 w-full rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold tabular-nums outline-none" />
                    <div className="flex gap-1.5">
                      <button type="submit" className="h-7 flex-1 rounded-full bg-[#3451e8] text-[11px] font-bold text-white">Save</button>
                      <button type="button" onClick={() => setEditingAccId(null)} className="h-7 rounded-full border border-[var(--dl-line)] px-3 text-[11px] font-semibold">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: acc.color }} />
                        <p className="text-xs font-bold">{acc.name}</p>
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
                    <p className="font-serif-display text-[32px] leading-none tabular-nums">
                      ₹{acc.balance.toLocaleString('en-IN')}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <form
          className="flex flex-wrap items-center gap-2 border-t border-[var(--dl-line)] pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            const val = Number.parseInt(depositAmt, 10);
            if (!Number.isFinite(val) || val <= 0) return;
            setAccounts((prev) => prev.map((a) => (a.id === depositAccId ? { ...a, balance: a.balance + val } : a)));
            setDepositAmt('');
            setCoinDropCount((c) => c + 1);
          }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider pk-text-muted">Add money:</span>
          <input type="number" min="1" placeholder="Amount ₹" value={depositAmt} onChange={(e) => setDepositAmt(e.target.value)} className="h-9 w-28 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none" />
          <select value={depositAccId} onChange={(e) => setDepositAccId(e.target.value)} className="h-9 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none">
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <button type="submit" className="inline-flex h-9 items-center gap-1 rounded-full bg-[#0e9f6e] px-4 text-xs font-semibold text-white hover:bg-[#0b855c]">
            <Plus className="h-3.5 w-3.5" /> Add money
          </button>
        </form>
      </section>

      {/* ROW 3: Purchase & Savings Goals — Water-Wave Glass Jars & 3D Coins */}
      <section className="dl-card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">Purchase &amp; Savings Goals</h2>
              <p className="mt-1 text-xs pk-text-muted">Hover to shake a jar · tap to drop coins &amp; fill the water level.</p>
            </div>
          </div>
          <button type="button" onClick={() => setShowAddGoal((v) => !v)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#3451e8] px-4 text-xs font-semibold text-white hover:bg-[#2238c2]">
            <Plus className="h-3.5 w-3.5" /> Add Purchase Goal
          </button>
        </div>

        <AnimatePresence>
          {showAddGoal && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleAddGoal} className="grid gap-2.5 overflow-hidden rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-4 sm:grid-cols-12">
              <input type="text" value={goalEmoji} onChange={(e) => setGoalEmoji(e.target.value)} aria-label="Goal emoji" className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-center text-base sm:col-span-1" />
              <input type="text" placeholder="What do you want to buy? (e.g. Watch, Laptop)" value={goalName} onChange={(e) => setGoalName(e.target.value)} className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none sm:col-span-5" />
              <input type="number" min="1" placeholder="Target ₹" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs tabular-nums outline-none sm:col-span-3" />
              <button type="submit" className="inline-flex h-10 items-center justify-center gap-1 rounded-full bg-[#0e9f6e] px-4 text-xs font-semibold text-white sm:col-span-3">
                <Sparkles className="h-3.5 w-3.5" /> Create Jar
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => (
            <SavingsJar
              key={g.id}
              goal={g}
              burstTick={jarCoinBurst[g.id] ?? 0}
              customAmount={goalCustomAmt[g.id] ?? ''}
              onCustomAmountChange={(val) => setGoalCustomAmt((prev) => ({ ...prev, [g.id]: val }))}
              onTopUp={(delta) => handleTopUpGoal(g.id, delta)}
              onDelete={() => setGoals((prev) => prev.filter((x) => x.id !== g.id))}
            />
          ))}
        </div>
      </section>

      {/* ROW 4: Where This Month Went (Spotlight Donut) + Recent Expenses TOGETHER */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section data-no-tilt className="dl-card flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
              <TrendingUp className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[24px] leading-none">
                Where {now.toLocaleDateString('en-US', { month: 'long' })} went
              </h2>
              <p className="mt-1 text-xs pk-text-muted tabular-nums">
                ₹{monthSpent.toLocaleString('en-IN')} of ₹{money.monthlyBudgetInr.toLocaleString('en-IN')} budget · hover a slice
              </p>
            </div>
          </div>

          {categoryTotals.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-10 text-xs pk-text-muted">No expenses logged this month.</div>
          ) : (() => {
            const focusedCat = hoveredCat ? categoryTotals.find((c) => c.key === hoveredCat) : null;
            const centerLabel = focusedCat ? focusedCat.label : 'Spent';
            const centerAmount = focusedCat ? focusedCat.total : monthSpent;
            const centerPct = focusedCat ? Math.round((focusedCat.total / Math.max(1, monthSpent)) * 100) : spentPct;
            const biggest = categoryTotals[0];
            const perDay = Math.round(monthSpent / Math.max(1, now.getDate()));
            return (
              <>
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className="relative h-48 w-48 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryTotals}
                          dataKey="total"
                          nameKey="label"
                          innerRadius={56}
                          outerRadius={80}
                          paddingAngle={3}
                          cornerRadius={10}
                          stroke="none"
                          onMouseEnter={(_, idx) => setHoveredCat(categoryTotals[idx]?.key ?? null)}
                          onMouseLeave={() => setHoveredCat(null)}
                        >
                          {categoryTotals.map((c) => (
                            <Cell
                              key={c.key}
                              fill={c.color}
                              opacity={hoveredCat !== null && hoveredCat !== c.key ? 0.2 : 1}
                              style={{ transition: 'opacity 200ms ease', cursor: 'pointer' }}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-[11px] font-bold" style={{ color: focusedCat?.color ?? 'var(--dl-ink-3)' }}>
                        {centerLabel}
                      </span>
                      <span className="font-serif-display text-[30px] leading-none tabular-nums">
                        ₹{centerAmount.toLocaleString('en-IN')}
                      </span>
                      <span className="mt-0.5 text-[10.5px] font-medium pk-text-muted">
                        {centerPct}% {focusedCat ? 'of spend' : 'of budget'}
                      </span>
                    </div>
                  </div>
                  <div className="w-full flex-1 space-y-1">
                    {categoryTotals.map((c) => {
                      const active = hoveredCat === c.key;
                      const dimmed = hoveredCat !== null && !active;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onMouseEnter={() => setHoveredCat(c.key)}
                          onMouseLeave={() => setHoveredCat(null)}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs tabular-nums transition-all ${
                            active ? 'bg-[var(--dl-surface-2)] font-bold' : dimmed ? 'opacity-30' : 'font-medium hover:bg-[var(--dl-surface-2)]/70'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                            {c.label}
                          </span>
                          <span className="font-semibold">₹{c.total.toLocaleString('en-IN')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-[var(--dl-surface-2)] p-3">
                    <p className="flex items-center gap-1 text-[10.5px] font-semibold pk-text-muted">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: biggest.color }} /> Biggest
                    </p>
                    <p className="font-serif-display mt-1 text-[26px] leading-none tabular-nums">
                      {Math.round((biggest.total / Math.max(1, monthSpent)) * 100)}%
                    </p>
                    <p className="mt-0.5 text-[10.5px] pk-text-muted">{biggest.label}</p>
                  </div>
                  <div className="rounded-2xl bg-[var(--dl-surface-2)] p-3">
                    <p className="flex items-center gap-1 text-[10.5px] font-semibold pk-text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0e9f6e]" /> Left
                    </p>
                    <p className="font-serif-display mt-1 text-[26px] leading-none tabular-nums">
                      ₹{Math.max(0, remaining).toLocaleString('en-IN')}
                    </p>
                    <p className="mt-0.5 text-[10.5px] pk-text-muted">this month</p>
                  </div>
                  <div className="rounded-2xl bg-[var(--dl-surface-2)] p-3">
                    <p className="flex items-center gap-1 text-[10.5px] font-semibold pk-text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#3451e8]" /> Per day
                    </p>
                    <p className="font-serif-display mt-1 text-[26px] leading-none tabular-nums">
                      ₹{perDay.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-0.5 text-[10.5px] pk-text-muted">per day</p>
                  </div>
                </div>
              </>
            );
          })()}
        </section>

        <section className="dl-card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--dl-line)] px-5 py-4">
            <h2 className="font-serif-display text-[24px] leading-none">Recent Expenses</h2>
            <span className="rounded-full bg-[var(--dl-surface-2)] px-2.5 py-0.5 text-[11px] font-semibold pk-text-muted">
              {money.expenses.length} total
            </span>
          </div>
          {money.expenses.length === 0 ? (
            <p className="p-5 text-xs pk-text-muted">Nothing logged yet.</p>
          ) : (
            <div className="divide-y divide-[var(--dl-line)]">
              {money.expenses.slice(0, 8).map((exp) => {
                const catObj = CATEGORIES.find((c) => c.key === exp.category);
                return (
                  <div key={exp.id} className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[var(--dl-surface-2)]/60">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold uppercase" style={{ backgroundColor: `${catObj?.color ?? '#3451e8'}18`, color: catObj?.color ?? '#3451e8' }}>
                        {exp.category.slice(0, 1)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{exp.note}</p>
                        <p className="text-[11px] capitalize pk-text-muted">{exp.category} · {exp.date}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-bold tabular-nums">-₹{exp.amountInr.toLocaleString('en-IN')}</span>
                      <button type="button" onClick={() => onDeleteExpense(exp.id)} aria-label="Delete expense" className="rounded-lg p-1 text-[#8E8E93] hover:text-[#e5486a]">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ROW 5: Log Expense + Split & Paid for Friends TOGETHER */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <form onSubmit={handleAdd} className="dl-card space-y-3 bg-gradient-to-br from-[#f0f7ff] via-[var(--dl-surface)] to-[#ecfdf5] p-5 sm:p-6 dark:from-[#13223b] dark:via-[#141a2e] dark:to-[#112922]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-display flex items-center gap-2 text-[24px] leading-none">
              <PiggyBank className="h-4 w-4 text-[#0e9f6e]" /> Log Expense
            </h2>
            <button
              type="button"
              onClick={() => setEnableInlineSplit((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-colors ${
                enableInlineSplit ? 'bg-[#e0559b] text-white' : 'border border-[var(--dl-line)] bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:border-[#e0559b] hover:text-[#e0559b]'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> {enableInlineSplit ? 'Split ON' : 'Split equally'}
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input type="number" min="1" placeholder="Amount ₹ (e.g. 2000)" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none focus:border-[#3451e8]" />
            <select value={selectedPayAccId} onChange={(e) => setSelectedPayAccId(e.target.value)} aria-label="Paid from account" className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none focus:border-[#3451e8]">
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <input type="text" placeholder="What was it? (e.g. Dinner, Cab, Movie)" value={note} onChange={(e) => setNote(e.target.value)} className="h-10 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8]" />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const active = category === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
                    active ? 'text-white shadow-sm' : 'border border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] hover:bg-[var(--dl-surface-2)]'
                  }`}
                  style={active ? { backgroundColor: c.color } : undefined}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: active ? '#fff' : c.color }} />
                  {c.label}
                </button>
              );
            })}
          </div>
          <AnimatePresence>
            {enableInlineSplit && (() => {
              const totalAmt = Number.parseFloat(amount) || 0;
              const headcount = splitMembers.length + (includeMe ? 1 : 0);
              const perPerson = headcount > 0 ? Math.round(totalAmt / headcount) : 0;
              const suggestions = savedNames.filter(
                (n) => !splitMembers.some((m) => m.toLowerCase() === n.toLowerCase()) && n.toLowerCase().includes(memberInput.trim().toLowerCase()),
              );
              return (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-2.5 overflow-hidden rounded-2xl border border-[#f5c2dc] bg-[#fff5fa] p-3.5 dark:border-[#e0559b]/30 dark:bg-[#2a1728]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#e0559b]">Split people (full ₹{Math.round(totalAmt).toLocaleString('en-IN')} deducted)</span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[var(--dl-ink-2)]">
                      <input type="checkbox" checked={includeMe} onChange={(e) => setIncludeMe(e.target.checked)} className="h-3.5 w-3.5 accent-[#e0559b]" /> Include me
                    </label>
                  </div>
                  {splitMembers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {includeMe && <span className="rounded-full bg-[#e8ecff] px-2.5 py-1 text-[11px] font-bold text-[#3451e8]">You · ₹{perPerson}</span>}
                      {splitMembers.map((person) => (
                        <button key={person} type="button" onClick={() => setSplitMembers((prev) => prev.filter((p) => p !== person))} className="rounded-full bg-[#e0559b] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#c84386]">
                          {person} · ₹{perPerson} ×
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-1.5">
                    <input type="text" placeholder="Type friend's name & press Enter…" value={memberInput} onChange={(e) => setMemberInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addMemberChip(memberInput); } }} className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none" />
                    <button type="button" onClick={() => addMemberChip(memberInput)} className="h-9 rounded-full bg-[#e0559b] px-3 text-xs font-bold text-white">+ Add</button>
                  </div>
                  {suggestions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider pk-text-muted">Saved:</span>
                      {suggestions.slice(0, 8).map((n) => (
                        <button key={n} type="button" onClick={() => addMemberChip(n)} className="rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 py-0.5 text-[11px] font-semibold hover:border-[#e0559b] hover:text-[#e0559b]">
                          + {n}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })()}
          </AnimatePresence>
          <div className="flex justify-end">
            <button type="submit" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#3451e8] px-5 text-xs font-semibold text-white hover:bg-[#2238c2]">
              <Plus className="h-4 w-4" /> {enableInlineSplit && splitMembers.length > 0 ? 'Add Expense & Split' : 'Log Expense'}
            </button>
          </div>
        </form>

        <section className="dl-card space-y-4 bg-gradient-to-br from-[#fff5fa] via-[var(--dl-surface)] to-[#f5f3ff] p-5 sm:p-6 dark:from-[#2a1728] dark:via-[#141a2e] dark:to-[#1e1b38]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffe6f3] text-[#e0559b]">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Split &amp; Friends</h2>
                <p className="mt-0.5 text-[11px] pk-text-muted">₹{pendingSplitTotal.toLocaleString('en-IN')} owed to you</p>
              </div>
            </div>
            <div className="inline-flex rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-0.5 text-[11px] font-semibold">
              {(['pending', 'settled', 'all'] as const).map((f) => (
                <button key={f} type="button" onClick={() => setSplitFilter(f)} className={`rounded-full px-2.5 py-1 capitalize ${splitFilter === f ? 'bg-[var(--dl-surface)] text-[var(--dl-ink)] shadow-sm' : 'text-[var(--dl-ink-3)]'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddSplit} className="grid gap-2 sm:grid-cols-12">
            <input type="text" placeholder="Name" value={splitPerson} onChange={(e) => setSplitPerson(e.target.value)} className="h-9 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none sm:col-span-4" />
            <input type="number" min="1" placeholder="₹" value={splitAmount} onChange={(e) => setSplitAmount(e.target.value)} className="h-9 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold tabular-nums outline-none sm:col-span-3" />
            <input type="text" placeholder="For what?" value={splitNote} onChange={(e) => setSplitNote(e.target.value)} className="h-9 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none sm:col-span-3" />
            <button type="submit" className="h-9 rounded-full bg-[#e0559b] text-xs font-bold text-white hover:bg-[#c84386] sm:col-span-2">+ Add</button>
          </form>

          {filteredSplits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--dl-line)] p-5 text-center text-xs pk-text-muted">
              {splitFilter === 'pending' ? 'All settled up! Nobody owes you right now.' : 'No splits in this view yet.'}
            </div>
          ) : (
            <div className="divide-y divide-[var(--dl-line)]">
              {filteredSplits.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${s.settled ? 'bg-[#0e9f6e]' : 'bg-[#e0559b]'}`}>
                      {s.settled ? <Check className="h-4 w-4 stroke-[3]" /> : s.person.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className={`text-sm font-semibold ${s.settled ? 'text-[var(--dl-ink-3)] line-through' : ''}`}>{s.person}</p>
                      <p className="text-[10.5px] pk-text-muted">{s.note}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-xs font-bold tabular-nums ${s.settled ? 'text-[#0e9f6e] line-through' : ''}`}>₹{s.amount.toLocaleString('en-IN')}</span>
                    {!s.settled && (
                      <button
                        type="button"
                        onClick={() =>
                          setSharePayload({
                            kind: 'split',
                            title: `Hey ${s.person}!`,
                            subtitle: `${s.note} · ${s.date}`,
                            highlight: `₹${s.amount.toLocaleString('en-IN')}`,
                            message: `Friendly split reminder — ₹${s.amount.toLocaleString('en-IN')} is pending for ${s.note}. Ping me once you send it 😊`,
                          })
                        }
                        className="inline-flex h-7 items-center gap-1 rounded-full bg-[#25D366] px-2.5 text-[10.5px] font-bold text-white hover:bg-[#1fb85a]"
                      >
                        <MessageCircle className="h-3 w-3" /> Share Card
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const targetAccId = s.accountId ?? accounts[0]?.id;
                        const delta = s.settled ? -s.amount : s.amount;
                        if (targetAccId) {
                          setAccounts((prev) => prev.map((a) => (a.id === targetAccId ? { ...a, balance: Math.max(0, a.balance + delta) } : a)));
                        }
                        setSplits((prev) => prev.map((x) => (x.id === s.id ? { ...x, settled: !x.settled } : x)));
                      }}
                      className={`h-7 rounded-full px-2.5 text-[10.5px] font-semibold ${s.settled ? 'bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)]' : 'bg-[#e0f6ec] text-[#0e9f6e]'}`}
                    >
                      {s.settled ? 'Undo' : 'Settled'}
                    </button>
                    <button type="button" onClick={() => setSplits((prev) => prev.filter((x) => x.id !== s.id))} aria-label={`Delete split with ${s.person}`} className="rounded-lg p-1 text-[var(--dl-ink-3)] hover:text-[#e5486a]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ROW 6: Six Months of Spending — FULL WIDTH at the very bottom, NO hover tilt! */}
      <section data-no-tilt className="dl-card p-5 sm:p-6">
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
              <span className="h-2 w-4 rounded-full bg-gradient-to-r from-[#3451e8] to-[#a855f7]" /> Spent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-[#e5486a]" /> Budget
            </span>
          </div>
        </div>
        <div className="h-[270px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sixMonthData} margin={{ top: 22, right: 20, left: -4, bottom: 2 }}>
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
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 11.5, fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a91ab', fontSize: 10.5 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
              <ReferenceLine
                y={money.monthlyBudgetInr}
                stroke="#e5486a"
                strokeDasharray="6 6"
                strokeWidth={1.6}
                label={{ value: `Budget ₹${money.monthlyBudgetInr.toLocaleString('en-IN')}`, position: 'insideTopRight', fill: '#e5486a', fontSize: 11.5, fontWeight: 700, dy: -16 }}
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
                      <p className={`mt-0.5 font-semibold ${over ? 'text-[#e5486a]' : 'text-[#7c5cff]'}`}>₹{row.spent.toLocaleString('en-IN')} spent {over ? '(over)' : ''}</p>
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
                  return <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={6} fill="#ffffff" stroke={over ? '#e5486a' : '#7c5cff'} strokeWidth={3} />;
                }}
                activeDot={{ r: 8, fill: '#ffffff', stroke: '#3451e8', strokeWidth: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
