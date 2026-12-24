import { Check } from 'lucide-react';
import { FlameIcon } from '../components/FlameIcon';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { StreakTracker } from '../types';

interface JournalPageProps {
  journalStreak: StreakTracker;
  noSugar: StreakTracker;
  onToggleJournalToday: () => void;
  onToggleNoSugarToday: () => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MILESTONES = [7, 14, 30, 60, 100];

function StreakCard({
  title,
  subtitle,
  tracker,
  accent,
  soft,
  onToggle,
}: {
  title: string;
  subtitle: string;
  tracker: StreakTracker;
  accent: string;
  soft: string;
  onToggle: () => void;
}) {
  const nextMilestone = MILESTONES.find((m) => m > tracker.streak) ?? 100;
  const pct = Math.min(100, Math.round((tracker.streak / nextMilestone) * 100));

  return (
    <section
      className="dl-card flex flex-col justify-between gap-5 p-6"
      style={tracker.doneToday ? { background: `linear-gradient(150deg, ${soft} 0%, var(--dl-surface) 95%)` } : undefined}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="dl-eyebrow">{subtitle}</p>
          <h2 className="mt-1 font-serif-display text-[30px] leading-none">{title}</h2>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold tabular-nums">
            <FlameIcon size={24} active={tracker.streak > 0} />
            <span>{tracker.streak} day streak</span>
            <span className="text-xs font-normal pk-text-muted">· Best {tracker.bestStreak}d</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-xs font-semibold transition-all ${
            tracker.doneToday
              ? 'bg-[#0e9f6e] text-white shadow-sm'
              : 'bg-[#3451e8] text-white shadow-sm hover:bg-[#2238c2]'
          }`}
        >
          <Check className="h-4 w-4 stroke-[2.5]" />
          {tracker.doneToday ? 'Done today' : 'Mark done'}
        </button>
      </div>

      <div>
        <p className="dl-eyebrow mb-2">This week</p>
        <div className="grid grid-cols-7 gap-1.5">
          {DAY_LABELS.map((d, i) => {
            const on = tracker.week[i];
            return (
              <div
                key={i}
                className="flex h-10 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold"
                style={
                  on
                    ? { backgroundColor: accent, color: '#fff' }
                    : { backgroundColor: 'var(--dl-surface-2)', color: 'var(--dl-ink-3)' }
                }
              >
                {on ? <FlameIcon size={14} active /> : <span>{d}</span>}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
          <span className="pk-text-muted">Next milestone: {nextMilestone} days</span>
          <span className="tabular-nums" style={{ color: accent }}>
            {pct}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#eef0f6] dark:bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: accent }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {MILESTONES.map((m) => {
            const hit = tracker.streak >= m;
            return (
              <span
                key={m}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  hit
                    ? 'bg-[#fff3d1] text-[#b45309] dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-[#f2f4fa] pk-text-muted dark:bg-white/5'
                }`}
              >
                {hit && <FlameIcon size={12} active />}
                {m}d
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function JournalPage({
  journalStreak,
  noSugar,
  onToggleJournalToday,
  onToggleNoSugarToday,
}: JournalPageProps) {
  return (
    <div className="animate-page-in space-y-6">
      <PageHeroBanner
        theme="journal"
        eyebrow="Streaks & Check-ins"
        title="Journal & No Sugar"
        subtitle="Just tick whether you wrote your journal today and stayed sugar-free — keep the flame alive."
        milestones={[
          {
            label: 'Journal streak',
            value: `${journalStreak.streak}d`,
            pct: Math.min(100, (journalStreak.streak / 30) * 100),
          },
          {
            label: 'No Sugar streak',
            value: `${noSugar.streak}d`,
            pct: Math.min(100, (noSugar.streak / 30) * 100),
          },
          {
            label: 'Best combo',
            value: `${Math.max(journalStreak.bestStreak, noSugar.bestStreak)}d`,
            pct: 100,
          },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <StreakCard
          title="Journal written today?"
          subtitle="Follow-up check-in"
          tracker={journalStreak}
          accent="#7c5cff"
          soft="#efeaff"
          onToggle={onToggleJournalToday}
        />

        <StreakCard
          title="No Sugar today?"
          subtitle="Clean eating streak"
          tracker={noSugar}
          accent="#e5486a"
          soft="#ffe8ee"
          onToggle={onToggleNoSugarToday}
        />
      </div>
    </div>
  );
}
