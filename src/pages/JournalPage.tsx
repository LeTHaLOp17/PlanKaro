import { useState } from 'react';
import { BookText, Frown, Meh, Plus, Smile, Sparkles, Trash2, Zap } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { getLocalDateKey } from '../lib/schedule';
import type { JournalEntry, JournalMood } from '../types';

interface JournalPageProps {
  entries: JournalEntry[];
  onAddEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDeleteEntry: (id: string) => void;
}

const MOODS: { key: JournalMood; label: string; icon: typeof Smile; pillClass: string }[] = [
  {
    key: 'great',
    label: 'Great',
    icon: Sparkles,
    pillClass: 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300',
  },
  {
    key: 'good',
    label: 'Good',
    icon: Smile,
    pillClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  },
  {
    key: 'okay',
    label: 'Okay',
    icon: Meh,
    pillClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
  },
  {
    key: 'low',
    label: 'Low',
    icon: Frown,
    pillClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  {
    key: 'stressed',
    label: 'Stressed',
    icon: Zap,
    pillClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
  },
];

export function JournalPage({ entries, onAddEntry, onDeleteEntry }: JournalPageProps) {
  const [mood, setMood] = useState<JournalMood>('good');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    onAddEntry({
      date: getLocalDateKey(),
      mood,
      title: title.trim() || 'Daily Reflection',
      body: body.trim(),
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="animate-page-in space-y-6">
      <PageHeader
        eyebrow="Reflect"
        title="Daily Journal"
        subtitle="Capture wins, thoughts, workouts, and lessons in a calm private space."
      />

      <form onSubmit={handleSubmit} className="pk-card space-y-4 p-5 sm:p-6">
        <div>
          <span className="mb-2 block text-xs font-semibold pk-text-secondary">
            How are you feeling today?
          </span>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setMood(key)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  mood === key
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'pk-subtle text-slate-700 hover:bg-purple-100 dark:text-slate-300 dark:hover:bg-purple-900/40'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          placeholder="Title (e.g. Solid run + finished DSA assignment)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 w-full rounded-2xl border border-purple-200/70 bg-white/60 px-4 text-sm font-semibold outline-none focus:border-purple-500 dark:border-purple-800/60 dark:bg-slate-900/60"
        />

        <textarea
          rows={4}
          placeholder="Aaj kya achha hua? What went wrong? Kal kya improve karna hai?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-2xl border border-purple-200/70 bg-white/60 px-4 py-3 text-sm leading-relaxed outline-none focus:border-purple-500 dark:border-purple-800/60 dark:bg-slate-900/60"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-purple-600 px-5 text-xs font-bold text-white shadow-md shadow-purple-600/25 hover:bg-purple-700"
          >
            <Plus className="h-4 w-4" />
            Save Entry
          </button>
        </div>
      </form>

      {entries.length === 0 ? (
        <div className="pk-card flex flex-col items-center p-10 text-center">
          <BookText className="h-8 w-8 text-purple-400" />
          <p className="mt-3 font-display text-base font-bold">No journal entries yet</p>
          <p className="mt-1 text-xs pk-text-muted">Write your first reflection above.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {entries.map((entry) => {
            const moodMeta = MOODS.find((m) => m.key === entry.mood) ?? MOODS[1];
            const MoodIcon = moodMeta.icon;
            return (
              <article key={entry.id} className="pk-card flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${moodMeta.pillClass}`}
                  >
                    <MoodIcon className="h-3 w-3" />
                    {moodMeta.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium pk-text-muted">{entry.date}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label="Delete entry"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-3 font-display text-base font-bold">{entry.title}</h3>
                {entry.body && (
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed pk-text-secondary">
                    {entry.body}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
