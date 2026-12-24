import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { ITEM_TYPE_META } from '../lib/meta';
import { quickChipDate, toDateTimeLocalValue } from '../lib/schedule';
import type { ItemType, LinkedInStage, PlannerItem, Priority, RepeatRule } from '../types';

interface QuickAddSheetProps {
  open: boolean;
  defaultType?: ItemType;
  initialTitle?: string;
  initialNotes?: string;
  initialDueAt?: string;
  onClose: () => void;
  onAdd: (item: Omit<PlannerItem, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
}

const SELECTABLE_TYPES: ItemType[] = [
  'task',
  'event',
  'registration',
  'linkedin',
  'workout',
  'medicine',
  'assignment',
];

export function QuickAddSheet({
  open,
  defaultType = 'task',
  initialTitle = '',
  initialNotes = '',
  initialDueAt,
  onClose,
  onAdd,
}: QuickAddSheetProps) {
  const [title, setTitle] = useState(initialTitle);
  const [type, setType] = useState<ItemType>(defaultType);
  const [notes, setNotes] = useState(initialNotes);
  const [dueLocal, setDueLocal] = useState(() =>
    toDateTimeLocalValue(initialDueAt ?? quickChipDate('one_hour').toISOString()),
  );
  const [repeatRule, setRepeatRule] = useState<RepeatRule>('none');
  const [priority, setPriority] = useState<Priority>('medium');
  const [important, setImportant] = useState(false);
  const [location, setLocation] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [registrationFee, setRegistrationFee] = useState('0');
  const [linkedinStage, setLinkedinStage] = useState<LinkedInStage>('idea');
  const [course, setCourse] = useState('');
  const [dose, setDose] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialTitle);
      setNotes(initialNotes);
      setType(defaultType);
      setDueLocal(
        toDateTimeLocalValue(initialDueAt ?? quickChipDate('one_hour').toISOString()),
      );
      setImportant(defaultType === 'medicine' || defaultType === 'registration');
      setLocation('');
      setRegistrationUrl('');
      setRegistrationFee('0');
      setLinkedinStage('idea');
      setCourse('');
      setDose('');
      setRepeatRule(defaultType === 'workout' || defaultType === 'medicine' ? 'daily' : 'none');
    }
  }, [open, defaultType, initialTitle, initialNotes, initialDueAt]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const applyChip = (chip: 'one_hour' | 'aaj_shaam' | 'kal_subah' | 'is_weekend') => {
    setDueLocal(toDateTimeLocalValue(quickChipDate(chip).toISOString()));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const dueDate = new Date(dueLocal);
    const feeNumber = Number.parseInt(registrationFee, 10);

    onAdd({
      type,
      title: title.trim(),
      notes: notes.trim() || undefined,
      dueAt: Number.isNaN(dueDate.getTime()) ? new Date().toISOString() : dueDate.toISOString(),
      repeatRule,
      priority,
      important,
      location: location.trim() || undefined,
      registrationUrl: registrationUrl.trim() || undefined,
      registrationFeeInr:
        type === 'registration' && !Number.isNaN(feeNumber) ? Math.max(0, feeNumber) : undefined,
      registrationDone: type === 'registration' ? false : undefined,
      linkedinStage: type === 'linkedin' ? linkedinStage : undefined,
      course: type === 'assignment' ? course.trim() || undefined : undefined,
      dose: type === 'medicine' ? dose.trim() || undefined : undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Add"
        className="animate-pop-in safe-bottom max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-2xl dark:border dark:border-slate-800 dark:bg-[#121a2d] sm:rounded-[28px]"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Quick Add
            </h2>
            <p className="text-xs pk-text-muted">Save anything in under 5 seconds</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="pk-title" className="mb-1.5 block text-xs font-semibold pk-text-secondary">
              Title
            </label>
            <input
              id="pk-title"
              autoFocus
              type="text"
              required
              placeholder="Kya yaad rakhna hai?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] font-medium outline-none transition-colors focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold pk-text-secondary">Category</span>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {SELECTABLE_TYPES.map((t) => {
                const meta = ITEM_TYPE_META[t];
                const Icon = meta.icon;
                const selected = type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'pk-subtle text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700/70'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold pk-text-secondary">
              When? (Quick chips)
            </span>
            <div className="mb-2 flex flex-wrap gap-2">
              {(
                [
                  ['one_hour', '1 ghante baad'],
                  ['aaj_shaam', 'Aaj shaam'],
                  ['kal_subah', 'Kal subah'],
                  ['is_weekend', 'Is weekend'],
                ] as const
              ).map(([chip, label]) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => applyChip(chip)}
                  className="h-9 rounded-xl bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="datetime-local"
              value={dueLocal}
              onChange={(e) => setDueLocal(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          </div>

          {type === 'event' && (
            <input
              type="text"
              placeholder="Location / Venue (optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          )}

          {type === 'registration' && (
            <div className="grid grid-cols-3 gap-2">
              <input
                type="url"
                placeholder="Registration link (https://...)"
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
                className="col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              />
              <input
                type="number"
                min="0"
                placeholder="Fee ₹"
                value={registrationFee}
                onChange={(e) => setRegistrationFee(e.target.value)}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
              />
            </div>
          )}

          {type === 'linkedin' && (
            <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-900">
              {(['idea', 'draft', 'scheduled', 'posted'] as LinkedInStage[]).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setLinkedinStage(stage)}
                  className={`h-9 rounded-xl text-xs font-semibold capitalize transition-colors ${
                    linkedinStage === stage
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-indigo-600 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          )}

          {type === 'assignment' && (
            <input
              type="text"
              placeholder="Subject / Course (e.g. DSA, OS, DBMS)"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          )}

          {type === 'medicine' && (
            <input
              type="text"
              placeholder="Dose (e.g. 1 tablet after dinner)"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={repeatRule}
              onChange={(e) => setRepeatRule(e.target.value as RepeatRule)}
              className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            >
              <option value="none">Repeat: Once</option>
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekends">Weekends</option>
              <option value="weekly">Weekly</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            >
              <option value="low">Priority: Low</option>
              <option value="medium">Priority: Medium</option>
              <option value="high">Priority: High</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3">
              <BellRing className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Telegram follow-up until reply
                </p>
                <p className="text-xs pk-text-muted">Ping every 10 min until Done (max 3x)</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={important}
              onChange={(e) => setImportant(e.target.checked)}
              className="h-5 w-5 rounded accent-indigo-600"
            />
          </label>

          <textarea
            rows={2}
            placeholder="Notes, hook, or details (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
          />

          <button
            type="submit"
            className="h-12 w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition-colors hover:bg-indigo-700"
          >
            Save to PlanKaro
          </button>
        </form>
      </div>
    </div>
  );
}
