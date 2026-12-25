import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  AlertCircle,
  CheckCircle2,
  IndianRupee,
  PiggyBank,
  Plus,
  Trash2,
  Wallet,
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

const CATEGORIES: { key: ExpenseCategory; label: string }[] = [
  { key: 'food', label: 'Food' },
  { key: 'travel', label: 'Travel' },
  { key: 'shopping', label: 'Shopping' },
  { key: 'bills', label: 'Bills' },
  { key: 'health', label: 'Health' },
  { key: 'fun', label: 'Fun' },
  { key: 'study', label: 'Study' },
  { key: 'other', label: 'Other' },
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
    if (!Number.isNaN(val) && val > 0) onUpdateBudget(val);
    setEditingBudget(false);
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="money"
        eyebrow="Finance & Spending"
        title="Money & Budget"
        subtitle="Today's spend, monthly cap, and safe daily spending limit."
        milestones={[
          { label: 'Today', value: `₹${todaySpent.toLocaleString('en-IN')}`, pct: Math.min(100, (todaySpent / Math.max(1, money.monthlyBudgetInr / 30)) * 100) },
          { label: 'Budget used', value: `${spentPct}%`, pct: spentPct },
          { label: 'Savings goal', value: `${savingsPct}%`, pct: savingsPct },
        ]}
      />

      {/* Clean Monochrome Verdict Card */}
      <section className="rounded-[24px] bg-[#E6EFE9] p-6 text-[#272D29] dark:bg-[#1E2A25] dark:text-[#EEF2EF]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                isOver
                  ? 'text-[#FF3B30] dark:text-[#FF453A]'
                  : isTight
                    ? 'text-[#FF9500]'
                    : 'text-[#34C759]'
              }`}
            >
              {isOver || isTight ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {isOver
                ? 'Over monthly budget'
                : isTight
                  ? 'Approaching monthly limit'
                  : 'Safe to spend'}
            </p>
            <p className="mt-2 font-serif-display text-5xl leading-none tabular-nums">
              ₹{Math.abs(remaining).toLocaleString('en-IN')}
            </p>
            <p className="mt-1.5 text-sm pk-text-muted tabular-nums">
              {isOver
                ? `Over your ₹${money.monthlyBudgetInr.toLocaleString('en-IN')} monthly cap.`
                : `Left this month · Safe daily spend ₹${safePerDay.toLocaleString('en-IN')}/day (${daysLeft} days left)`}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-medium pk-text-muted">Today&apos;s spend</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
              ₹{todaySpent.toLocaleString('en-IN')}
            </p>
            {editingBudget ? (
              <form onSubmit={handleSaveBudget} className="mt-2 flex gap-1.5 sm:justify-end">
                <input
                  type="number"
                  value={budgetDraft}
                  onChange={(e) => setBudgetDraft(e.target.value)}
                  className="h-8 w-24 rounded-[8px] border px-2 text-xs tabular-nums outline-none"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
                />
                <button
                  type="submit"
                  className="h-8 rounded-[8px] bg-[#007AFF] px-2.5 text-xs font-semibold text-white"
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
                className="mt-1 text-xs font-medium text-[#007AFF] hover:underline dark:text-[#0A84FF]"
              >
                Edit cap (₹{money.monthlyBudgetInr.toLocaleString('en-IN')})
              </button>
            )}
          </div>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isOver
                ? 'bg-[#FF3B30]'
                : isTight
                  ? 'bg-[#FF9500]'
                  : 'bg-[#007AFF] dark:bg-[#0A84FF]'
            }`}
            style={{ width: `${spentPct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs pk-text-muted tabular-nums">
          <span>Spent ₹{monthSpent.toLocaleString('en-IN')} ({spentPct}%)</span>
          <span>Cap ₹{money.monthlyBudgetInr.toLocaleString('en-IN')}</span>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <form onSubmit={handleAdd} className="pk-card space-y-3 p-5 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Wallet className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" />
            Log Expense
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
              <input
                type="number"
                min="1"
                required
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-10 w-full rounded-[10px] border pl-9 pr-3 text-sm tabular-nums outline-none"
                style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="h-10 rounded-[10px] border px-3 text-sm outline-none"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Note (e.g. Lunch)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10 rounded-[10px] border px-3 text-sm outline-none"
              style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--surface-canvas)' }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#5C7C6D] px-4 text-xs font-semibold text-white hover:bg-[#496658] dark:bg-[#8AB09D] dark:text-[#141917]"
            >
              <Plus className="h-4 w-4" />
              Add Expense
            </button>
          </div>
        </form>

        <section className="pk-card flex flex-col justify-between p-5">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider pk-text-muted">
              <PiggyBank className="h-3.5 w-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
              {money.savingsGoalName}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
              ₹{money.savingsCurrentInr.toLocaleString('en-IN')}
              <span className="ml-1 text-sm font-normal pk-text-muted">
                / ₹{money.savingsGoalInr.toLocaleString('en-IN')}
              </span>
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
              <div
                className="h-full rounded-full bg-[#007AFF] dark:bg-[#0A84FF]"
                style={{ width: `${savingsPct}%` }}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onAddSavings(500)}
              className="pk-subtle h-9 flex-1 text-xs font-semibold"
            >
              +₹500
            </button>
            <button
              type="button"
              onClick={() => onAddSavings(1000)}
              className="h-9 flex-1 rounded-[10px] bg-black text-xs font-semibold text-white dark:bg-white dark:text-black"
            >
              +₹1,000
            </button>
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="dl-card space-y-4 p-5">
          <h2 className="font-serif-display text-[22px] leading-none">Where this month went</h2>
          {categoryTotals.length === 0 ? (
            <p className="text-xs pk-text-muted">No expenses this month.</p>
          ) : (
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              {/* Interactive Recharts Multi-Segment Donut Chart */}
              <div className="relative h-40 w-40 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload as { label: string; total: number };
                        const pct = Math.round((row.total / Math.max(1, monthSpent)) * 100);
                        return (
                          <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-1.5 text-xs shadow-lg backdrop-blur-md">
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
                      innerRadius={48}
                      outerRadius={68}
                      paddingAngle={4}
                      cornerRadius={8}
                      stroke="none"
                    >
                      {categoryTotals.map((c, idx) => {
                        const palette = ['#3451e8', '#0e9f6e', '#7c5cff', '#f5a700', '#e5486a', '#1d8fe1'];
                        return <Cell key={c.key} fill={palette[idx % palette.length]} />;
                      })}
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
                {categoryTotals.map((c, idx) => {
                  const palette = ['#3451e8', '#0e9f6e', '#7c5cff', '#f5a700', '#e5486a', '#1d8fe1'];
                  const pct = Math.round((c.total / Math.max(1, monthSpent)) * 100);
                  return (
                    <div key={c.key} className="flex items-center justify-between text-xs font-medium tabular-nums">
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: palette[idx % palette.length] }}
                        />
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

        <section className="pk-card overflow-hidden">
          <h2 className="border-b px-5 py-3.5 text-sm font-semibold" style={{ borderColor: 'var(--border-default)' }}>
            Recent Expenses
          </h2>
          {money.expenses.length === 0 ? (
            <p className="p-5 text-xs pk-text-muted">Nothing logged yet.</p>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
              {money.expenses.slice(0, 8).map((exp) => (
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
                      className="rounded-lg p-1 text-[#8E8E93] hover:text-[#FF3B30]"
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
