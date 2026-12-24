import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  PiggyBank,
  Plus,
  Trash2,
  Wallet,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { getLocalDateKey } from '../lib/schedule';
import type { Expense, ExpenseCategory, MoneyState } from '../types';

interface MoneyPageProps {
  money: MoneyState;
  onAddExpense: (exp: Omit<Expense, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateBudget: (monthlyBudgetInr: number) => void;
  onAddSavings: (amountInr: number) => void;
}

const CATEGORIES: { key: ExpenseCategory; label: string; bar: string }[] = [
  { key: 'food', label: 'Food', bar: 'bg-purple-500' },
  { key: 'travel', label: 'Travel', bar: 'bg-fuchsia-500' },
  { key: 'shopping', label: 'Shopping', bar: 'bg-violet-500' },
  { key: 'bills', label: 'Bills', bar: 'bg-indigo-500' },
  { key: 'health', label: 'Health', bar: 'bg-rose-500' },
  { key: 'fun', label: 'Fun', bar: 'bg-amber-500' },
  { key: 'study', label: 'Study', bar: 'bg-sky-500' },
  { key: 'other', label: 'Other', bar: 'bg-slate-400' },
];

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

  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const monthPrefix = todayKey.slice(0, 7); // YYYY-MM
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
  const monthSpent = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amountInr, 0),
    [monthExpenses],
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

  const categoryTotals = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    for (const e of monthExpenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amountInr);
    }
    return CATEGORIES.map((c) => ({ ...c, total: map.get(c.key) ?? 0 }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseFloat(amount);
    if (!Number.isFinite(val) || val <= 0) return;
    onAddExpense({
      date: todayKey,
      amountInr: Math.round(val),
      category,
      note: note.trim() || CATEGORIES.find((c) => c.key === category)?.label || 'Expense',
    });
    setAmount('');
    setNote('');
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseInt(budgetDraft, 10);
    if (!Number.isNaN(val) && val > 0) {
      onUpdateBudget(val);
    }
    setEditingBudget(false);
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeader
        eyebrow="Finance OS"
        title="Money & Safe-to-Spend"
        subtitle="Track today's spend and instantly know if you can spend more this month."
      />

      {/* Safe-to-Spend Verdict Hero */}
      <section
        className={`relative overflow-hidden rounded-[28px] p-6 text-white shadow-xl ${
          isOver
            ? 'bg-gradient-to-br from-rose-600 via-rose-700 to-purple-900 shadow-rose-950/30'
            : isTight
              ? 'bg-gradient-to-br from-amber-500 via-orange-600 to-purple-800 shadow-amber-950/25'
              : 'bg-gradient-to-br from-purple-600 via-violet-700 to-fuchsia-700 shadow-purple-950/30'
        }`}
      >
        <div className="pk-hero-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-md">
              {isOver || isTight ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {isOver
                ? 'Over budget — stop non-essential spend'
                : isTight
                  ? 'Careful — nearing monthly limit'
                  : 'Yes, you can spend safely'}
            </p>
            <p className="mt-3 font-display text-4xl font-extrabold">
              ₹{Math.abs(remaining).toLocaleString('en-IN')}
              <span className="ml-2 text-lg font-semibold text-white/80">
                {isOver ? 'over budget' : 'left this month'}
              </span>
            </p>
            <p className="mt-1 text-sm text-white/90">
              {isOver
                ? `Reduce spending or adjust your ₹${money.monthlyBudgetInr.toLocaleString('en-IN')} cap.`
                : `Safe daily spend: ₹${safePerDay.toLocaleString('en-IN')}/day for the next ${daysLeft} days.`}
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-white/10 p-4 text-right backdrop-blur-md">
            <span className="text-xs font-semibold text-white/80">Today&apos;s Spend</span>
            <span className="font-display text-3xl font-extrabold">
              ₹{todaySpent.toLocaleString('en-IN')}
            </span>
            {editingBudget ? (
              <form onSubmit={handleSaveBudget} className="mt-1 flex gap-1.5">
                <input
                  type="number"
                  value={budgetDraft}
                  onChange={(e) => setBudgetDraft(e.target.value)}
                  className="h-8 w-24 rounded-lg bg-white/90 px-2 text-xs font-bold text-slate-900 outline-none"
                />
                <button
                  type="submit"
                  className="h-8 rounded-lg bg-slate-900 px-2.5 text-xs font-bold text-white"
                >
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
                className="text-xs font-semibold text-white/85 underline-offset-2 hover:underline"
              >
                Budget: ₹{money.monthlyBudgetInr.toLocaleString('en-IN')} (Edit)
              </button>
            )}
          </div>
        </div>

        <div className="relative z-10 mt-5 h-2.5 overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${spentPct}%` }}
          />
        </div>
        <div className="relative z-10 mt-1.5 flex justify-between text-[11px] font-semibold text-white/80">
          <span>Spent: ₹{monthSpent.toLocaleString('en-IN')} ({spentPct}%)</span>
          <span>Cap: ₹{money.monthlyBudgetInr.toLocaleString('en-IN')}</span>
        </div>
      </section>

      {/* Add Spend + Savings Goal */}
      <div className="grid gap-5 lg:grid-cols-3">
        <form onSubmit={handleAdd} className="pk-card space-y-3 p-5 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <h2 className="font-display text-base font-bold">Log Today&apos;s Spend</h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="number"
                min="1"
                required
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-11 w-full rounded-xl border border-purple-200/70 bg-white/60 pl-9 pr-3 text-sm font-bold outline-none focus:border-purple-500 dark:border-purple-800/60 dark:bg-slate-900/60"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="h-11 rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm outline-none dark:border-purple-800/60 dark:bg-slate-900/60"
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="What for? (e.g. Lunch)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-11 rounded-xl border border-purple-200/70 bg-white/60 px-3 text-sm outline-none focus:border-purple-500 dark:border-purple-800/60 dark:bg-slate-900/60"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple-600 px-5 text-xs font-bold text-white shadow-md shadow-purple-600/20 hover:bg-purple-700"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </button>
          </div>
        </form>

        {/* Savings Goal */}
        <section className="pk-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
              <PiggyBank className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Savings Goal</span>
            </div>
            <p className="mt-2 font-display text-base font-bold">{money.savingsGoalName}</p>
            <p className="mt-1 font-display text-2xl font-extrabold">
              ₹{money.savingsCurrentInr.toLocaleString('en-IN')}{' '}
              <span className="text-sm font-semibold pk-text-muted">
                / ₹{money.savingsGoalInr.toLocaleString('en-IN')}
              </span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-purple-100 dark:bg-purple-950/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500"
                style={{ width: `${savingsPct}%` }}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onAddSavings(500)}
              className="pk-subtle h-9 flex-1 text-xs font-bold text-purple-700 dark:text-purple-300"
            >
              +₹500
            </button>
            <button
              type="button"
              onClick={() => onAddSavings(1000)}
              className="h-9 flex-1 rounded-xl bg-purple-600 text-xs font-bold text-white"
            >
              +₹1,000
            </button>
          </div>
        </section>
      </div>

      {/* Category breakdown + recent list */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="pk-card space-y-3 p-5">
          <h2 className="font-display text-base font-bold">This Month by Category</h2>
          {categoryTotals.length === 0 ? (
            <p className="text-xs pk-text-muted">No expenses logged this month.</p>
          ) : (
            <div className="space-y-3">
              {categoryTotals.map((c) => {
                const pct = Math.round((c.total / Math.max(1, monthSpent)) * 100);
                return (
                  <div key={c.key}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span>{c.label}</span>
                      <span>
                        ₹{c.total.toLocaleString('en-IN')} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-purple-100 dark:bg-purple-950/60">
                      <div className={`h-full rounded-full ${c.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="pk-card space-y-3 p-5">
          <h2 className="font-display text-base font-bold">Recent Expenses</h2>
          {money.expenses.length === 0 ? (
            <p className="text-xs pk-text-muted">Nothing logged yet.</p>
          ) : (
            <div className="space-y-2">
              {money.expenses.slice(0, 8).map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between rounded-xl bg-white/50 px-3.5 py-2.5 dark:bg-purple-950/25"
                >
                  <div>
                    <p className="text-sm font-semibold">{exp.note}</p>
                    <p className="text-[11px] capitalize pk-text-muted">
                      {exp.category} · {exp.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-extrabold">
                      ₹{exp.amountInr.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label="Delete expense"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/40"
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
