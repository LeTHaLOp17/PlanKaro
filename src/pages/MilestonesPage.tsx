import { useMemo, useState } from 'react';
import { Check, Flag, Plus, Sparkles, Trash2 } from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { Milestone, MilestoneCategory } from '../types';

interface MilestonesPageProps {
  milestones: Milestone[];
  onAddMilestone: (m: Omit<Milestone, 'id' | 'createdAt' | 'steps'>) => void;
  onToggleStep: (milestoneId: string, stepId: string) => void;
  onAddStep: (milestoneId: string, label: string) => void;
  onDeleteMilestone: (id: string) => void;
}

const CATEGORIES: { key: MilestoneCategory; label: string }[] = [
  { key: 'fitness', label: 'Fitness' },
  { key: 'career', label: 'Career' },
  { key: 'study', label: 'Study' },
  { key: 'money', label: 'Money' },
  { key: 'travel', label: 'Travel' },
  { key: 'personal', label: 'Personal' },
];

export function MilestonesPage({
  milestones,
  onAddMilestone,
  onToggleStep,
  onAddStep,
  onDeleteMilestone,
}: MilestonesPageProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MilestoneCategory>('personal');
  const [targetDate, setTargetDate] = useState('');
  const [filter, setFilter] = useState<MilestoneCategory | 'all'>('all');
  const [stepDraft, setStepDraft] = useState<Record<string, string>>({});

  const filtered = useMemo(
    () => (filter === 'all' ? milestones : milestones.filter((m) => m.category === filter)),
    [milestones, filter],
  );

  const totalSteps = milestones.reduce((s, m) => s + m.steps.length, 0);
  const doneSteps = milestones.reduce((s, m) => s + m.steps.filter((st) => st.done).length, 0);
  const overallPct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 30);
    onAddMilestone({
      title: title.trim(),
      category,
      targetDate: targetDate || fallback.toISOString().slice(0, 10),
    });
    setTitle('');
    setTargetDate('');
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="milestones"
        eyebrow="Long-Term Goals"
        title="Milestones"
        subtitle="Break big goals into checkable checkpoints and watch every climb compound."
        milestones={[
          { label: 'Checkpoints', value: `${doneSteps}/${totalSteps}`, pct: overallPct },
          { label: 'Active goals', value: `${milestones.length}`, pct: Math.min(100, milestones.length * 25) },
          { label: 'Overall', value: `${overallPct}%`, pct: overallPct },
        ]}
      />

      {/* Overall Glass Progress Summary */}
      <section className="pk-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6EFE9] text-[#5C7C6D] dark:bg-[#8AB09D]/15 dark:text-[#8AB09D]">
            <Flag className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider pk-text-muted">
              Overall Milestone Progress
            </p>
            <p className="mt-0.5 text-2xl font-semibold tabular-nums">
              {doneSteps} / {totalSteps} checkpoints
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:w-60">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#5C7C6D] transition-all duration-500 dark:bg-[#8AB09D]"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-[#5C7C6D] tabular-nums dark:text-[#8AB09D]">
            {overallPct}%
          </span>
        </div>
      </section>

      {/* Add Milestone */}
      <form onSubmit={handleCreate} className="pk-card grid gap-2.5 p-4 sm:grid-cols-4 sm:p-5">
        <input
          type="text"
          required
          placeholder="New milestone (e.g. Finish React Native course)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 rounded-xl border px-3.5 text-sm outline-none sm:col-span-2"
          style={{ borderColor: 'var(--border-default)', backgroundColor: 'rgba(255,255,255,0.4)' }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as MilestoneCategory)}
          className="h-11 rounded-xl border px-3 text-sm outline-none"
          style={{ borderColor: 'var(--border-default)', backgroundColor: 'rgba(255,255,255,0.4)' }}
        >
          {CATEGORIES.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="h-11 w-full rounded-xl border px-3 text-xs outline-none"
            style={{ borderColor: 'var(--border-default)', backgroundColor: 'rgba(255,255,255,0.4)' }}
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-[#5C7C6D] px-4 text-xs font-semibold text-white hover:bg-[#496658] dark:bg-[#8AB09D] dark:text-[#141917]"
          >
            Add
          </button>
        </div>
      </form>

      {/* Filter Pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors ${
            filter === 'all'
              ? 'bg-[#5C7C6D] text-white dark:bg-[#8AB09D] dark:text-[#141917]'
              : 'pk-card pk-text-secondary'
          }`}
        >
          All ({milestones.length})
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setFilter(c.key)}
            className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors ${
              filter === c.key
                ? 'bg-[#5C7C6D] text-white dark:bg-[#8AB09D] dark:text-[#141917]'
                : 'pk-card pk-text-secondary'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Interactive Glass Milestone Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => {
          const done = m.steps.filter((s) => s.done).length;
          const pct = m.steps.length > 0 ? Math.round((done / m.steps.length) * 100) : 0;
          const complete = m.steps.length > 0 && done === m.steps.length;

          return (
            <article
              key={m.id}
              className="pk-card flex flex-col gap-4 p-5 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3C564A] dark:bg-[#8AB09D]/15 dark:text-[#A2C4B3]">
                      {m.category}
                    </span>
                    {complete && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C7C6D] dark:text-[#8AB09D]">
                        <Sparkles className="h-3 w-3" />
                        Reached
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-serif-display text-[22px] leading-snug">{m.title}</h2>
                  <p className="mt-0.5 text-xs pk-text-muted">Target · {m.targetDate}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteMilestone(m.id)}
                  aria-label="Delete milestone"
                  className="rounded-lg p-1.5 pk-text-muted hover:text-[#B86E58]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {m.note && <p className="text-xs leading-relaxed pk-text-secondary">{m.note}</p>}

              <div>
                <div className="mb-1.5 flex justify-between text-xs font-semibold tabular-nums">
                  <span className="pk-text-muted">
                    {done}/{m.steps.length} done
                  </span>
                  <span className="text-[#5C7C6D] dark:text-[#8AB09D]">{pct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#5C7C6D] transition-all duration-300 dark:bg-[#8AB09D]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Checkable checkpoints */}
              <div className="space-y-1.5">
                {m.steps.map((step) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onToggleStep(m.id, step.id)}
                    className="flex w-full items-center gap-2.5 rounded-xl bg-black/[0.025] px-3 py-2 text-left text-xs transition-colors hover:bg-[#E6EFE9]/70 dark:bg-white/[0.04] dark:hover:bg-[#8AB09D]/10"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        step.done
                          ? 'border-[#5C7C6D] bg-[#5C7C6D] text-white dark:border-[#8AB09D] dark:bg-[#8AB09D] dark:text-[#141917]'
                          : 'border-black/20 dark:border-white/25'
                      }`}
                    >
                      {step.done && <Check className="h-3 w-3 stroke-[2.8]" />}
                    </span>
                    <span className={step.done ? 'line-through opacity-55' : 'font-medium'}>
                      {step.label}
                    </span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = (stepDraft[m.id] ?? '').trim();
                  if (!val) return;
                  onAddStep(m.id, val);
                  setStepDraft((prev) => ({ ...prev, [m.id]: '' }));
                }}
                className="mt-auto flex gap-1.5 pt-1"
              >
                <input
                  type="text"
                  placeholder="Add checkpoint..."
                  value={stepDraft[m.id] ?? ''}
                  onChange={(e) => setStepDraft((prev) => ({ ...prev, [m.id]: e.target.value }))}
                  className="h-9 flex-1 rounded-xl border px-3 text-xs outline-none"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'rgba(255,255,255,0.35)' }}
                />
                <button
                  type="submit"
                  aria-label="Add checkpoint"
                  className="pk-subtle flex h-9 w-9 items-center justify-center text-[#5C7C6D] dark:text-[#8AB09D]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </article>
          );
        })}
      </div>
    </div>
  );
}
