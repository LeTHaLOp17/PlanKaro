import { useState } from 'react';
import { ArrowUp, NotebookPen, Trash2 } from 'lucide-react';
import type { CaptureItem, PlanKaroData, PlannerItem } from '../types';

interface DayNotesRailProps {
  data: PlanKaroData;
  nextItem?: PlannerItem;
  tomorrowItems: PlannerItem[];
  waterPct: number;
  stepsPct: number;
  milestonePct: number;
  budgetPct: number;
  onAddNote: (text: string) => void;
  onDeleteNote: (id: string) => void;
}

export function DayNotesRail({
  data,
  nextItem,
  tomorrowItems,
  waterPct,
  stepsPct,
  milestonePct,
  budgetPct,
  onAddNote,
  onDeleteNote,
}: DayNotesRailProps) {
  const [draft, setDraft] = useState('');
  const notes: CaptureItem[] = data.captures.filter((c) => c.status !== 'discarded').slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddNote(draft.trim());
    setDraft('');
  };

  return (
    <aside className="sticky top-0 hidden h-screen w-[320px] shrink-0 py-4 pr-4 xl:flex 2xl:w-[348px]">
      <div className="dl-card flex h-full w-full flex-col overflow-hidden rounded-[26px]">
        {/* Header */}
        <header className="flex items-center gap-3 border-b px-5 py-4" style={{ borderColor: 'var(--dl-line)' }}>
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ background: 'linear-gradient(135deg, #3451e8 0%, #7c5cff 60%, #c55cf5 100%)' }}
          >
            <NotebookPen className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-sans text-[14px] font-semibold leading-tight">Day notes</h2>
            <p className="truncate text-[11px] pk-text-muted">
              Up next · thoughts · saved on device
            </p>
          </div>
        </header>

        {/* Scrollable body */}
        <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Coming up next */}
          <section>
            <h3 className="font-serif-display text-[26px] leading-none">
              Coming up <span className="italic">next.</span>
            </h3>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#f7f8fc] p-3.5 dark:bg-white/[0.04]">
              <div className="flex min-w-0 items-stretch gap-3">
                <span className="w-1 shrink-0 rounded-full bg-[#0e1530] dark:bg-white" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold">
                    {nextItem ? nextItem.title : 'Clear schedule ahead'}
                  </p>
                  <p className="text-[11px] pk-text-muted">
                    {nextItem
                      ? new Date(nextItem.dueAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Take a calm breather'}
                  </p>
                </div>
              </div>
              {nextItem && (
                <span className="shrink-0 rounded-full border border-[#e5486a]/30 bg-[#ffe8ee] px-2.5 py-0.5 text-[10px] font-semibold text-[#e5486a] dark:bg-[#e5486a]/15">
                  Next
                </span>
              )}
            </div>
          </section>

          {/* Notes */}
          <section>
            <p className="dl-eyebrow mb-2.5">Notes</p>
            <div className="divide-y rounded-2xl border" style={{ borderColor: 'var(--dl-line)' }}>
              {notes.length === 0 ? (
                <p className="p-3.5 text-xs pk-text-muted">No quick notes yet.</p>
              ) : (
                notes.map((n) => (
                  <div key={n.id} className="group flex items-start gap-2.5 px-3.5 py-2.5">
                    <span className="mt-0.5 shrink-0 text-[10px] font-semibold tabular-nums pk-text-muted">
                      {new Date(n.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </span>
                    <p className="min-w-0 flex-1 text-[12px] leading-snug pk-text-secondary">
                      {n.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      aria-label="Delete note"
                      className="opacity-0 transition-opacity group-hover:opacity-100 pk-text-muted hover:text-[#e5486a]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Today so far */}
          <section>
            <p className="dl-eyebrow mb-2.5">Today so far</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Water', val: `${data.water.todayLiters.toFixed(1)}L`, pct: waterPct, color: '#1d8fe1' },
                { label: 'Steps', val: `${(data.fitness.todaySteps / 1000).toFixed(1)}k`, pct: stepsPct, color: '#0e9f6e' },
                { label: 'Goals', val: `${milestonePct}%`, pct: milestonePct, color: '#7c5cff' },
                { label: 'Budget', val: `${budgetPct}%`, pct: budgetPct, color: budgetPct < 15 ? '#e5486a' : budgetPct < 30 ? '#d48a00' : '#0e9f6e' },
              ].map((tile) => (
                <div
                  key={tile.label}
                  className="flex flex-col items-center rounded-2xl bg-[#f7f8fc] px-1.5 py-2.5 dark:bg-white/[0.04]"
                >
                  <div className="relative h-10 w-10">
                    <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
                      <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(138,145,171,0.18)" strokeWidth="3.5" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14.5"
                        fill="none"
                        stroke={tile.color}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={`${(tile.pct / 100) * 91.1} 91.1`}
                      />
                    </svg>
                  </div>
                  <span className="mt-1.5 text-[11px] font-bold tabular-nums">{tile.val}</span>
                  <span className="text-[10px] pk-text-muted">{tile.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Tomorrow */}
          <section>
            <p className="dl-eyebrow mb-2.5">Tomorrow</p>
            <div className="space-y-2">
              {tomorrowItems.length === 0 ? (
                <p className="text-xs pk-text-muted">Open day tomorrow.</p>
              ) : (
                tomorrowItems.slice(0, 4).map((item, i) => (
                  <div key={item.id} className="flex items-center gap-2.5 text-[12px]">
                    <span className="w-10 shrink-0 font-semibold tabular-nums pk-text-muted">
                      {new Date(item.dueAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        i === 0
                          ? 'bg-[#0e9f6e]'
                          : i === 1
                            ? 'bg-[#3451e8]'
                            : i === 2
                              ? 'bg-[#e5486a]'
                              : 'bg-[#1d8fe1]'
                      }`}
                    />
                    <span className="truncate font-medium pk-text-secondary">{item.title}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Bottom quick-jot composer */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t px-4 py-3"
          style={{ borderColor: 'var(--dl-line)' }}
        >
          <input
            type="text"
            placeholder="Jot a note…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-10 flex-1 rounded-full bg-[#f7f8fc] px-4 text-xs outline-none focus:ring-2 focus:ring-[#3451e8]/25 dark:bg-white/[0.06]"
          />
          <button
            type="submit"
            aria-label="Save note"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #3451e8, #7c5cff)' }}
          >
            <ArrowUp className="h-4 w-4 stroke-[2.5]" />
          </button>
        </form>
      </div>
    </aside>
  );
}
