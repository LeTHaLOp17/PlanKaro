import { useMemo, useState } from 'react';
import { CalendarPlus, ExternalLink, Film, Link2, Sparkles, Trash2 } from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { CaptureItem } from '../types';

interface InboxPageProps {
  captures: CaptureItem[];
  onAddCapture: (text: string, url?: string) => void;
  onScheduleCapture: (cap: CaptureItem) => void;
  onDiscardCapture: (id: string) => void;
}

export function InboxPage({
  captures,
  onAddCapture,
  onScheduleCapture,
  onDiscardCapture,
}: InboxPageProps) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [filter, setFilter] = useState<'all' | 'reel' | 'note'>('all');

  const inbox = useMemo(() => captures.filter((c) => c.status === 'inbox'), [captures]);
  const filtered = useMemo(() => {
    if (filter === 'reel') return inbox.filter((c) => c.source === 'reel');
    if (filter === 'note') return inbox.filter((c) => c.source !== 'reel');
    return inbox;
  }, [inbox, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddCapture(text.trim(), url.trim() || undefined);
    setText('');
    setUrl('');
  };

  return (
    <div className="animate-page-in space-y-5">
      <PageHeroBanner
        theme="inbox"
        eyebrow="Capture"
        title="Reels & Ideas Inbox"
        subtitle="Drop links, Telegram forwards, and raw ideas — schedule them whenever you're ready."
        milestones={[
          { label: 'In inbox', value: `${inbox.length}`, pct: Math.min(100, inbox.length * 25) },
          { label: 'Reels saved', value: `${inbox.filter((c) => c.source === 'reel').length}`, pct: 50 },
        ]}
      />

      <form onSubmit={handleSubmit} className="pk-card space-y-3 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            type="text"
            placeholder="Idea, Reel takeaway, or 'Isme kya karna hai?'"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-11 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white md:col-span-2"
          />
          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="url"
              placeholder="Optional Reel / URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-white"
            />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs pk-text-muted">
            Tip: Forward Instagram Reels straight to your Telegram bot to save them here.
          </p>
          <button
            type="submit"
            className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            Save to Inbox
          </button>
        </div>
      </form>

      <div className="flex items-center gap-2">
        {(
          [
            ['all', `All (${inbox.length})`],
            ['reel', 'Reels'],
            ['note', 'Notes & Bot'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`h-9 rounded-full px-4 text-xs font-semibold ${
              filter === key ? 'bg-slate-900 text-white dark:bg-indigo-600' : 'pk-card'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="pk-card flex flex-col items-center p-10 text-center">
          <Sparkles className="h-8 w-8 text-indigo-400" />
          <p className="mt-3 font-display text-base font-bold">Inbox is clean</p>
          <p className="mt-1 text-xs pk-text-muted">
            Save a Reel idea or LinkedIn hook above whenever inspiration hits.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((cap) => (
            <article key={cap.id} className="pk-card flex flex-col p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800/60">
                  {cap.source === 'reel' && <Film className="h-3 w-3" />}
                  {cap.source}
                </span>
                <button
                  type="button"
                  onClick={() => onDiscardCapture(cap.id)}
                  aria-label="Discard capture"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2.5 text-[15px] font-semibold leading-snug">{cap.text}</p>
              {cap.note && <p className="mt-1 text-xs pk-text-secondary">{cap.note}</p>}
              {cap.url && (
                <a
                  href={cap.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open link
                </a>
              )}
              <button
                type="button"
                onClick={() => onScheduleCapture(cap)}
                className="mt-auto inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-xs font-bold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                style={{ marginTop: 14 }}
              >
                <CalendarPlus className="h-4 w-4" />
                Kab karna hai? Schedule
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
