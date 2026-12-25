import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Clock, MapPin, Minus, Plus, Trash2, X } from 'lucide-react';
import type { PlannerItem, Priority } from '../../types';

interface BlockSheetProps {
  item: PlannerItem | null;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<PlannerItem>) => void;
  onAddStep: (id: string, text: string) => void;
  onToggleStep: (itemId: string, stepId: string) => void;
  onDone: (id: string) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_META: { id: Priority; label: string; color: string }[] = [
  { id: 'low', label: 'Low', color: '#0e9f6e' },
  { id: 'medium', label: 'Medium', color: '#3451e8' },
  { id: 'high', label: 'High', color: '#e5486a' },
];

export function BlockSheet({
  item,
  onClose,
  onUpdate,
  onAddStep,
  onToggleStep,
  onDone,
  onDelete,
}: BlockSheetProps) {
  const [stepText, setStepText] = useState('');

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (typeof document === 'undefined') return null;

  const shiftTime = (deltaMinutes: number) => {
    if (!item) return;
    const d = new Date(item.dueAt);
    d.setMinutes(d.getMinutes() + deltaMinutes);
    onUpdate(item.id, { dueAt: d.toISOString() });
  };

  const formattedTime = item
    ? new Date(item.dueAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '';

  const formattedDate = item
    ? new Date(item.dueAt).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    : '';

  const headerColor =
    item?.priority === 'high'
      ? 'linear-gradient(135deg, #e5486a 0%, #ff7390 100%)'
      : item?.priority === 'low'
        ? 'linear-gradient(135deg, #0e9f6e 0%, #2fd39a 100%)'
        : 'linear-gradient(135deg, #3451e8 0%, #7c5cff 100%)';

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[70] flex justify-end bg-[#0e1530]/40 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-label={`Edit ${item.title}`}
            initial={{ x: 44, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 44, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[430px] flex-col overflow-y-auto bg-[var(--dl-surface)] shadow-2xl sm:m-3 sm:h-[calc(100%-24px)] sm:rounded-[28px]"
          >
            {/* Coloured editable header */}
            <div className="relative shrink-0 overflow-hidden px-6 pb-5 pt-6 text-white" style={{ background: headerColor }}>
              <span className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close editor"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
                {item.type} · {formattedDate}
              </p>
              <input
                value={item.title}
                onChange={(e) => onUpdate(item.id, { title: e.target.value })}
                aria-label="Task title"
                className="font-serif-display mt-1.5 w-full bg-transparent pr-10 text-[30px] leading-tight text-white outline-none placeholder:text-white/60"
              />
              <p className="mt-1 flex items-center gap-1.5 text-[13px] text-white/90">
                <Clock className="h-3.5 w-3.5" /> {formattedTime}
                {item.location ? ` · ${item.location}` : ''}
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-6">
              {/* Time shifter */}
              <div className="rounded-2xl border border-[var(--dl-line)] p-3.5">
                <p className="dl-eyebrow">Scheduled time</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => shiftTime(-15)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--dl-surface-2)] text-[var(--dl-ink)] transition-colors hover:bg-[#e8ecff] hover:text-[#3451e8]"
                    aria-label="Move 15 minutes earlier"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-serif-display text-[30px] leading-none tabular-nums text-[var(--dl-ink)]">
                    {formattedTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => shiftTime(15)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--dl-surface-2)] text-[var(--dl-ink)] transition-colors hover:bg-[#e8ecff] hover:text-[#3451e8]"
                    aria-label="Move 15 minutes later"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Priority */}
              <div>
                <p className="dl-eyebrow mb-2">Priority</p>
                <div className="grid grid-cols-3 gap-2">
                  {PRIORITY_META.map((p) => {
                    const active = item.priority === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdate(item.id, { priority: p.id })}
                        className={`flex h-9 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold transition-all ${
                          active
                            ? 'border-transparent text-white shadow-sm'
                            : 'border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] hover:bg-[var(--dl-surface-2)]'
                        }`}
                        style={active ? { backgroundColor: p.color } : undefined}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: active ? '#fff' : p.color }}
                        />
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Location */}
              <label className="block">
                <span className="dl-eyebrow">Where</span>
                <span className="relative mt-1.5 block">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dl-ink-3)]" />
                  <input
                    type="text"
                    value={item.location ?? ''}
                    onChange={(e) => onUpdate(item.id, { location: e.target.value })}
                    placeholder="Add a place or link"
                    className="h-10 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] pl-9 pr-3 text-[13.5px] text-[var(--dl-ink)] outline-none focus:border-[#3451e8]"
                  />
                </span>
              </label>

              {/* Notes */}
              <label className="block">
                <span className="dl-eyebrow">Notes</span>
                <textarea
                  rows={3}
                  value={item.notes ?? ''}
                  onChange={(e) => onUpdate(item.id, { notes: e.target.value })}
                  placeholder="What matters for this block?"
                  className="mt-1.5 w-full resize-none rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 py-2.5 text-[13.5px] text-[var(--dl-ink)] outline-none focus:border-[#3451e8]"
                />
              </label>

              {/* Checklist steps */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="dl-eyebrow">Checklist</span>
                  {item.steps && item.steps.length > 0 && (
                    <span className="text-[11.5px] font-semibold text-[var(--dl-ink-3)]">
                      {item.steps.filter((s) => s.done).length}/{item.steps.length}
                    </span>
                  )}
                </div>
                <div className="divide-y divide-[var(--dl-line)]">
                  {(item.steps ?? []).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onToggleStep(item.id, st.id)}
                      className="flex w-full items-center gap-3 py-2 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          st.done
                            ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                            : 'border-[var(--dl-line)] bg-[var(--dl-surface)]'
                        }`}
                      >
                        {st.done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </span>
                      <span
                        className={`flex-1 text-[13.5px] ${
                          st.done ? 'text-[var(--dl-ink-3)] line-through' : 'text-[var(--dl-ink)]'
                        }`}
                      >
                        {st.text}
                      </span>
                    </button>
                  ))}
                </div>
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!stepText.trim()) return;
                    onAddStep(item.id, stepText.trim());
                    setStepText('');
                  }}
                >
                  <input
                    type="text"
                    value={stepText}
                    onChange={(e) => setStepText(e.target.value)}
                    placeholder="Add a step…"
                    className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-[13px] outline-none focus:border-[#3451e8]"
                  />
                  <button
                    type="submit"
                    disabled={!stepText.trim()}
                    className="h-9 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)] px-3 text-xs font-semibold text-[var(--dl-ink)] hover:bg-[#e8ecff] hover:text-[#3451e8] disabled:opacity-50"
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Footer Actions */}
              <div className="mt-auto flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onDone(item.id);
                    onClose();
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#0e9f6e] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0b855c]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {item.status === 'done' ? 'Reopen task' : 'Mark done'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(item.id);
                    onClose();
                  }}
                  aria-label="Delete task"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] transition-colors hover:bg-[#ffe8ee] hover:text-[#e5486a]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
