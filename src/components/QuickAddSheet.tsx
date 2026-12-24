import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ITEM_TYPE_META } from '../lib/meta';
import { quickChipDate, toDateTimeLocalValue } from '../lib/schedule';
import type { ItemType, LinkedInStage, PlannerItem, Priority, RepeatRule } from '../types';

interface QuickAddSheetProps {
  open: boolean;
  defaultType?: ItemType;
  initialTitle?: string;
  initialNotes?: string;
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
  onClose,
  onAdd,
}: QuickAddSheetProps) {
  const [title, setTitle] = useState(initialTitle);
  const [type, setType] = useState<ItemType>(defaultType);
  const [notes, setNotes] = useState(initialNotes);
  const [dueLocal, setDueLocal] = useState(() =>
    toDateTimeLocalValue(quickChipDate('one_hour').toISOString()),
  );
  const [repeatRule, setRepeatRule] = useState<RepeatRule>('none');
  const [priority, setPriority] = useState<Priority>('medium');
  const [important, setImportant] = useState(false);
  const [location, setLocation] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [registrationFee, setRegistrationFee] = useState('0');
  const [linkedinStage, setLinkedinStage] = useState<LinkedInStage>('idea');
  const [dose, setDose] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialTitle);
      setNotes(initialNotes);
      setType(defaultType);
      setDueLocal(toDateTimeLocalValue(quickChipDate('one_hour').toISOString()));
      setImportant(defaultType === 'medicine' || defaultType === 'registration');
      setLocation('');
      setRegistrationUrl('');
      setRegistrationFee('0');
      setLinkedinStage('idea');
      setDose('');
      setRepeatRule(defaultType === 'workout' || defaultType === 'medicine' ? 'daily' : 'none');
    }
  }, [open, defaultType, initialTitle, initialNotes]);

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
      dose: type === 'medicine' ? dose.trim() || undefined : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center">
      <div className="safe-bottom max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:bg-slate-900 sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Quick Add</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              5 second mein save karo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            required
            placeholder="Kya yaad rakhna hai?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Type
            </label>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {SELECTABLE_TYPES.map((t) => {
                const meta = ITEM_TYPE_META[t];
                const selected = type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Kab? (Quick chips)
            </label>
            <div className="mb-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyChip('one_hour')}
                className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              >
                1 ghante baad
              </button>
              <button
                type="button"
                onClick={() => applyChip('aaj_shaam')}
                className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              >
                Aaj shaam
              </button>
              <button
                type="button"
                onClick={() => applyChip('kal_subah')}
                className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              >
                Kal subah
              </button>
              <button
                type="button"
                onClick={() => applyChip('is_weekend')}
                className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              >
                Is weekend
              </button>
            </div>
            <input
              type="datetime-local"
              value={dueLocal}
              onChange={(e) => setDueLocal(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {type === 'event' && (
            <input
              type="text"
              placeholder="Location / Venue (optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          )}

          {type === 'registration' && (
            <div className="grid grid-cols-3 gap-2">
              <input
                type="url"
                placeholder="Registration link (https://...)"
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
                className="col-span-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="number"
                min="0"
                placeholder="Fee ₹"
                value={registrationFee}
                onChange={(e) => setRegistrationFee(e.target.value)}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          )}

          {type === 'linkedin' && (
            <div className="grid grid-cols-4 gap-1.5">
              {(['idea', 'draft', 'scheduled', 'posted'] as LinkedInStage[]).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setLinkedinStage(stage)}
                  className={`rounded-xl py-2 text-xs font-semibold capitalize ${
                    linkedinStage === stage
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          )}

          {type === 'medicine' && (
            <input
              type="text"
              placeholder="Dose (e.g. 1 tablet after dinner)"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          )}

          <div className="grid grid-cols-2 gap-2">
            <select
              value={repeatRule}
              onChange={(e) => setRepeatRule(e.target.value as RepeatRule)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="none">Repeat: Ek baar</option>
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekends">Weekends</option>
              <option value="weekly">Weekly</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="low">Priority: Low</option>
              <option value="medium">Priority: Medium</option>
              <option value="high">Priority: High</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/70">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Telegram follow-up until reply
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Done nahi kiya toh har 10 min baad ping (max 3x)
              </p>
            </div>
            <input
              type="checkbox"
              checked={important}
              onChange={(e) => setImportant(e.target.checked)}
              className="h-5 w-5 rounded accent-blue-600"
            />
          </label>

          <textarea
            rows={2}
            placeholder="Notes / hook / details (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <button
            type="submit"
            className="w-full rounded-2xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-transform active:scale-[0.99] hover:bg-blue-700"
          >
            Save to PlanKaro
          </button>
        </form>
      </div>
    </div>
  );
}
