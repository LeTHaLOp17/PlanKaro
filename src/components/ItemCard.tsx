import {
  ArrowRight,
  BellRing,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  Trash2,
} from 'lucide-react';
import { ITEM_TYPE_META, LINKEDIN_STAGE_META } from '../lib/meta';
import { formatShortDue } from '../lib/schedule';
import type { PlannerItem } from '../types';

interface ItemCardProps {
  item: PlannerItem;
  isOverdue?: boolean;
  compact?: boolean;
  onDone: (id: string) => void;
  onSnooze: (id: string, minutes?: number) => void;
  onDelete: (id: string) => void;
  onToggleRegistration?: (id: string) => void;
  onAdvanceLinkedIn?: (id: string) => void;
}

export function ItemCard({
  item,
  isOverdue,
  compact = false,
  onDone,
  onSnooze,
  onDelete,
  onToggleRegistration,
  onAdvanceLinkedIn,
}: ItemCardProps) {
  const meta = ITEM_TYPE_META[item.type];
  const TypeIcon = meta.icon;
  const stageMeta = item.linkedinStage ? LINKEDIN_STAGE_META[item.linkedinStage] : null;
  const isDone = item.status === 'done';

  return (
    <article
      className={`group rounded-[20px] border-2 transition-transform hover:-translate-y-0.5 ${compact ? 'p-3' : 'p-4'} ${
        isOverdue && !isDone
          ? 'border-[#1E1A2B] bg-[#FFE4E6] shadow-[3px_3px_0_#1E1A2B] dark:border-rose-400/50 dark:bg-rose-950/40'
          : 'pk-card'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Min 44px effective tap area via padding wrapper */}
        <button
          type="button"
          onClick={() => onDone(item.id)}
          aria-label={isDone ? 'Completed' : 'Mark as done'}
          className="-m-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
              isDone
                ? 'border-emerald-500 bg-emerald-500 text-white'
                : 'border-slate-300 text-transparent group-hover:border-indigo-500 dark:border-slate-600 dark:group-hover:border-indigo-400'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.badgeClass}`}
            >
              <TypeIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{meta.shortLabel}</span>
            </span>

            {item.important && !isDone && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60">
                <BellRing className="h-3 w-3" aria-hidden="true" />
                Follow-up
              </span>
            )}

            {stageMeta && (
              <button
                type="button"
                onClick={() => onAdvanceLinkedIn?.(item.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80 ${stageMeta.colorClass}`}
                title="Advance stage"
              >
                {stageMeta.label}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}

            {item.type === 'registration' && (
              <button
                type="button"
                onClick={() => onToggleRegistration?.(item.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  item.registrationDone
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60'
                    : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60'
                }`}
              >
                {item.registrationDone ? 'Registered' : 'Pending Reg'}
              </button>
            )}
          </div>

          <h3
            className={`mt-2 text-[15px] font-semibold leading-snug ${
              isDone
                ? 'text-slate-400 line-through dark:text-slate-500'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {item.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            {item.course && (
              <span className="rounded-md bg-black/[0.06] px-2 py-0.5 text-[11px] font-semibold text-[#3C3C43] dark:bg-white/10 dark:text-[#EBEBF5]">
                {item.course}
              </span>
            )}
            {item.dose && (
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Dose: {item.dose}
              </span>
            )}
          </div>

          {item.notes && !compact && (
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed pk-text-secondary">
              {item.notes}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pk-text-muted">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                isOverdue && !isDone ? 'text-rose-600 dark:text-rose-400' : ''
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatShortDue(item.dueAt)}
            </span>

            {item.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {item.location}
              </span>
            )}

            {item.type === 'registration' && typeof item.registrationFeeInr === 'number' && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {item.registrationFeeInr === 0 ? 'Free' : `₹${item.registrationFeeInr}`}
              </span>
            )}

            {item.registrationUrl && (
              <a
                href={item.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Register
              </a>
            )}
          </div>

          {!isDone && (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDone(item.id)}
                className="inline-flex h-8 items-center justify-center rounded-xl border-2 border-[#1E1A2B] bg-[#FF5C35] px-3 text-xs font-extrabold text-white shadow-[2px_2px_0_#1E1A2B] transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
              >
                Mark done
              </button>
              <button
                type="button"
                onClick={() => onSnooze(item.id, 10)}
                className="pk-subtle inline-flex h-9 items-center justify-center px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-slate-700/70"
              >
                +10m snooze
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label="Delete item"
                className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
