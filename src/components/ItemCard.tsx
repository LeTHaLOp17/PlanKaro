import { BellRing, Check, Clock, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import { ITEM_TYPE_META, LINKEDIN_STAGE_META } from '../lib/meta';
import { formatShortDue } from '../lib/schedule';
import type { PlannerItem } from '../types';

interface ItemCardProps {
  item: PlannerItem;
  isOverdue?: boolean;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration?: (id: string) => void;
  onAdvanceLinkedIn?: (id: string) => void;
}

export function ItemCard({
  item,
  isOverdue,
  onDone,
  onSnooze,
  onDelete,
  onToggleRegistration,
  onAdvanceLinkedIn,
}: ItemCardProps) {
  const meta = ITEM_TYPE_META[item.type];
  const stageMeta = item.linkedinStage ? LINKEDIN_STAGE_META[item.linkedinStage] : null;

  return (
    <div
      className={`rounded-2xl border p-3.5 transition-all active:scale-[0.99] ${
        isOverdue
          ? 'border-rose-300/80 bg-rose-50/70 dark:border-rose-900/70 dark:bg-rose-950/25'
          : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onDone(item.id)}
          aria-label="Mark done"
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-slate-300 text-transparent transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-600 dark:hover:border-emerald-400 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-400"
        >
          <Check className="h-4 w-4 stroke-[2.5]" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
            >
              <span>{meta.emoji}</span>
              <span>{meta.label}</span>
            </span>

            {item.important && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                <BellRing className="h-3 w-3" />
                Follow-up
              </span>
            )}

            {stageMeta && (
              <button
                type="button"
                onClick={() => onAdvanceLinkedIn?.(item.id)}
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80 ${stageMeta.colorClass}`}
                title="Tap to move to next stage"
              >
                {stageMeta.label} →
              </button>
            )}

            {item.type === 'registration' && (
              <button
                type="button"
                onClick={() => onToggleRegistration?.(item.id)}
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  item.registrationDone
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {item.registrationDone ? 'Registered ✓' : 'Pending Reg'}
              </button>
            )}
          </div>

          <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-slate-900 dark:text-slate-100">
            {item.title}
          </h3>

          {item.dose && (
            <p className="mt-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              Dose: {item.dose}
            </p>
          )}

          {item.notes && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.notes}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                isOverdue ? 'text-rose-600 dark:text-rose-400' : ''
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatShortDue(item.dueAt)}
            </span>

            {item.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {item.location}
              </span>
            )}

            {item.type === 'registration' && typeof item.registrationFeeInr === 'number' && (
              <span className="font-medium text-slate-600 dark:text-slate-300">
                {item.registrationFeeInr === 0 ? 'Free' : `₹${item.registrationFeeInr}`}
              </span>
            )}

            {item.registrationUrl && (
              <a
                href={item.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Link
              </a>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDone(item.id)}
              className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => onSnooze(item.id, 10)}
              className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Snooze 10m
            </button>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label="Delete item"
              className="ml-auto rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
