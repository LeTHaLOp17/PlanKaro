import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Award,
  Check,
  Flame,
  Footprints,
  RotateCw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { FlameIcon } from '../components/FlameIcon';
import { PageHeroBanner } from '../components/PageHeroBanner';
import {
  computeAutoActivityFlags,
  loadActivityStreaks,
  saveActivityStreaks,
  setStreakDoneToday,
  type ActivityStreakKey,
  type ActivityStreaksState,
} from '../lib/activityStreaks';
import type { PlanKaroData, StreakTracker, TabKey } from '../types';

interface JournalPageProps {
  journalStreak: StreakTracker;
  noSugar: StreakTracker;
  onToggleJournalToday: () => void;
  onToggleNoSugarToday: () => void;
  onNavigate?: (tab: TabKey) => void;
  data?: PlanKaroData;
}

type StreakFilter = 'all' | 'wellness' | 'activity';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MILESTONES: { days: number; name: string; emoji: string }[] = [
  { days: 7, name: 'First Spark', emoji: '🔥' },
  { days: 14, name: 'Blazing', emoji: '⚡' },
  { days: 30, name: 'Unstoppable', emoji: '🚀' },
  { days: 60, name: 'Iron Habit', emoji: '🛡️' },
  { days: 100, name: 'Legend', emoji: '👑' },
];

/* ── Fire Spark Celebration Burst ─────────────────────────────────────────── */
function FireBurst({ burstKey }: { burstKey: number }) {
  if (!burstKey) return null;
  const colors = ['#f97316', '#facc15', '#e5486a', '#7c5cff', '#0e9f6e', '#0ea5e9'];
  return (
    <div key={burstKey} className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <div className="relative">
        {Array.from({ length: 20 }, (_, i) => {
          const angle = (i / 20) * Math.PI * 2;
          const dist = 64 + (i % 3) * 34;
          return (
            <motion.span
              key={i}
              initial={{ x: 0, y: 0, scale: 1.1, opacity: 1 }}
              animate={{
                x: Math.cos(angle) * dist,
                y: Math.sin(angle) * dist - 30,
                scale: 0,
                opacity: 0,
                rotate: 160,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute block h-3 w-3 rounded-full"
              style={{ background: colors[i % colors.length] }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ── 3D Flip Streak Card ──────────────────────────────────────────────────── */
function StreakFlipCard({
  title,
  subtitle,
  tip,
  emoji,
  tracker,
  accent,
  accentEnd,
  soft,
  autoSynced,
  sourceLabel,
  onOpenSource,
  onToggle,
  onCelebrate,
}: {
  title: string;
  subtitle: string;
  tip: string;
  emoji: string;
  tracker: StreakTracker;
  accent: string;
  accentEnd: string;
  soft: string;
  autoSynced?: boolean;
  sourceLabel?: string;
  onOpenSource?: () => void;
  onToggle: () => void;
  onCelebrate: (msg: string) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const nextMilestone = MILESTONES.find((m) => m.days > tracker.streak)?.days ?? 100;
  const pct = Math.min(100, Math.round((tracker.streak / nextMilestone) * 100));

  const handleTick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const wasDone = tracker.doneToday;
    onToggle();
    if (!wasDone) {
      onCelebrate(`${emoji} ${title.replace('?', '')} locked in! Keep the flame burning!`);
    }
  };

  return (
    <div
      data-no-tilt
      className="group h-[346px] cursor-pointer [perspective:1300px]"
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 185, damping: 22 }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* ── FRONT: Live Flame Card ── */}
        <div
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--dl-line)] p-5 sm:p-6 shadow-[0_18px_40px_-24px_rgba(14,21,48,0.4)] transition-shadow group-hover:shadow-[0_26px_54px_-20px_rgba(249,115,22,0.3)] [backface-visibility:hidden]"
          style={{
            background: tracker.doneToday
              ? `linear-gradient(145deg, ${soft} 0%, var(--dl-surface) 92%)`
              : 'var(--dl-surface)',
          }}
        >
          {/* Top header */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: soft, color: accent }}
                >
                  <span>{emoji}</span>
                  {subtitle}
                </span>
                {autoSynced && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[9.5px] font-extrabold text-[#0e9f6e]">
                    ⚡ Auto-synced
                  </span>
                )}
              </div>
              <h2 className="mt-2 truncate font-serif-display text-[28px] leading-none text-[var(--dl-ink)]">
                {title}
              </h2>
            </div>

            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleTick}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold text-white shadow-md transition hover:opacity-95"
              style={{
                background: tracker.doneToday
                  ? 'linear-gradient(135deg, #0e9f6e, #059669)'
                  : `linear-gradient(135deg, ${accent}, ${accentEnd})`,
              }}
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" />
              {tracker.doneToday ? 'Done' : 'Mark done'}
            </motion.button>
          </div>

          {/* Big Flame Counter */}
          <div className="flex items-center gap-4">
            <motion.div
              animate={tracker.streak > 0 ? { scale: [1, 1.07, 1], rotate: [-2, 2, -2] } : undefined}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-inner"
              style={{ background: soft }}
            >
              <FlameIcon size={38} active={tracker.streak > 0} />
            </motion.div>
            <div>
              <p className="font-serif-display text-[46px] leading-none tabular-nums" style={{ color: accent }}>
                {tracker.streak}
                <span className="ml-1.5 font-sans text-sm font-bold pk-text-muted">
                  day streak
                </span>
              </p>
              <p className="mt-1 text-xs font-semibold pk-text-muted">
                Best ever: <strong className="text-[var(--dl-ink)]">{tracker.bestStreak} days</strong>
              </p>
            </div>
          </div>

          {/* 7-day flame strip */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider pk-text-muted">
              <span>This week</span>
              <div className="flex items-center gap-2 normal-case tracking-normal">
                {sourceLabel && onOpenSource && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSource();
                    }}
                    className="inline-flex items-center gap-0.5 font-bold hover:underline"
                    style={{ color: accent }}
                  >
                    {sourceLabel}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
                <span className="inline-flex items-center gap-1 text-[#3451e8]">
                  <RotateCw className="h-3 w-3 transition-transform duration-500 group-hover:rotate-180" />
                  Trophies
                </span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_SHORT.map((d, i) => {
                const on = tracker.week[i];
                return (
                  <motion.div
                    key={i}
                    whileHover={{ y: -2, scale: 1.06 }}
                    className="flex h-10 flex-col items-center justify-center rounded-xl text-[11px] font-extrabold shadow-sm"
                    style={
                      on
                        ? { background: `linear-gradient(145deg, ${accent}, ${accentEnd})`, color: '#fff' }
                        : { backgroundColor: 'var(--dl-surface-2)', color: 'var(--dl-ink-3)' }
                    }
                  >
                    {on ? <FlameIcon size={15} active /> : <span>{d}</span>}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Thin Milestone Bar */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-bold">
              <span className="pk-text-muted">Next badge: {nextMilestone} days</span>
              <span className="tabular-nums" style={{ color: accent }}>
                {pct}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--dl-line)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${accent}, ${accentEnd})` }}
              />
            </div>
          </div>
        </div>

        {/* ── BACK: Trophy Case ── */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-[26px] border border-[var(--dl-line)] p-6 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{
            background: `linear-gradient(145deg, var(--dl-surface) 0%, ${soft} 100%)`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
                style={{ background: `linear-gradient(135deg, ${accent}, ${accentEnd})` }}
              >
                <Trophy className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: accent }}>
                  Milestone Trophies
                </p>
                <h3 className="font-serif-display text-[22px] leading-none">{title.replace('?', '')}</h3>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-bold text-[var(--dl-ink-2)] dark:bg-white/10">
              <RotateCw className="h-3 w-3" />
              Flip back
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {MILESTONES.map((m) => {
              const hit = tracker.bestStreak >= m.days || tracker.streak >= m.days;
              return (
                <div
                  key={m.days}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                    hit
                      ? 'border-amber-300/70 bg-[#fffbeb] dark:border-amber-500/30 dark:bg-amber-950/40'
                      : 'border-[var(--dl-line)] bg-[var(--dl-surface)]/80 opacity-65'
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold">
                    <span className="text-base">{hit ? m.emoji : '🔒'}</span>
                    {m.name}
                  </span>
                  <span className="rounded-full bg-[var(--dl-surface)] px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums" style={hit ? { color: '#b45309' } : undefined}>
                    {m.days} days {hit ? '✓' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="rounded-xl bg-white/75 px-3 py-2 text-[11px] font-medium pk-text-muted dark:bg-white/5">
            💡 <strong>Tip:</strong> {tip}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export function JournalPage({
  journalStreak,
  noSugar,
  onToggleJournalToday,
  onToggleNoSugarToday,
  onNavigate,
  data,
}: JournalPageProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [toast, setToast] = useState('');
  const [filter, setFilter] = useState<StreakFilter>('all');
  const [activity, setActivity] = useState<ActivityStreaksState>(loadActivityStreaks);

  // Auto-mark Walking / Running / Workout streaks whenever Health/Routine hits the goal!
  useEffect(() => {
    if (!data) return;
    const flags = computeAutoActivityFlags(data);
    setActivity((prev) => {
      let changed = false;
      const next = { ...prev };
      if (flags.walking && !prev.walking.doneToday) {
        next.walking = setStreakDoneToday(prev.walking, true);
        changed = true;
      }
      if (flags.running && !prev.running.doneToday) {
        next.running = setStreakDoneToday(prev.running, true);
        changed = true;
      }
      if (flags.workout && !prev.workout.doneToday) {
        next.workout = setStreakDoneToday(prev.workout, true);
        changed = true;
      }
      if (changed) {
        saveActivityStreaks(next);
        return next;
      }
      return prev;
    });
  }, [data]);

  const toggleActivity = (key: ActivityStreakKey) => {
    setActivity((prev) => {
      const next = {
        ...prev,
        [key]: setStreakDoneToday(prev[key], !prev[key].doneToday),
      };
      saveActivityStreaks(next);
      return next;
    });
  };

  const autoFlags = data
    ? computeAutoActivityFlags(data)
    : { walking: false, running: false, workout: false };

  const fireCelebrate = (msg: string) => {
    setBurstKey((k) => k + 1);
    setToast(msg);
    window.setTimeout(() => setToast(''), 3800);
  };

  const cards = [
    {
      id: 'journal',
      group: 'wellness' as const,
      title: 'Journal written today?',
      subtitle: 'Follow-up check-in',
      emoji: '📓',
      tip: 'Just 3 bullet points before bed keeps the habit effortless.',
      tracker: journalStreak,
      accent: '#7c5cff',
      accentEnd: '#4f46e5',
      soft: '#efeaff',
      autoSynced: false,
      onToggle: onToggleJournalToday,
    },
    {
      id: 'nosugar',
      group: 'wellness' as const,
      title: 'No Sugar today?',
      subtitle: 'Clean eating streak',
      emoji: '🍃',
      tip: 'Swap sugary drinks with cold lemon water when cravings hit.',
      tracker: noSugar,
      accent: '#e5486a',
      accentEnd: '#f97316',
      soft: '#ffe8ee',
      autoSynced: false,
      onToggle: onToggleNoSugarToday,
    },
    {
      id: 'walking',
      group: 'activity' as const,
      title: 'Walking goal',
      subtitle: 'Auto from Steps',
      emoji: '🚶',
      tip: data
        ? `Hit ${data.fitness.stepGoal.toLocaleString('en-IN')} steps on Health & this ticks automatically!`
        : 'Hit your daily step goal and this streak marks itself done.',
      tracker: activity.walking,
      accent: '#0e9f6e',
      accentEnd: '#059669',
      soft: '#e0f6ec',
      autoSynced: autoFlags.walking,
      sourceLabel: 'Steps',
      onOpenSource: onNavigate ? () => onNavigate('routine') : undefined,
      onToggle: () => toggleActivity('walking'),
    },
    {
      id: 'running',
      group: 'activity' as const,
      title: 'Running streak',
      subtitle: 'Auto from Run Log',
      emoji: '🏃',
      tip: 'Log any run in Health → Running Log and this flame lights up automatically.',
      tracker: activity.running,
      accent: '#0284c7',
      accentEnd: '#3451e8',
      soft: '#e3f1ff',
      autoSynced: autoFlags.running,
      sourceLabel: 'Runs',
      onOpenSource: onNavigate ? () => onNavigate('routine') : undefined,
      onToggle: () => toggleActivity('running'),
    },
    {
      id: 'workout',
      group: 'activity' as const,
      title: 'Workout streak',
      subtitle: 'Auto from Gym',
      emoji: '🏋️',
      tip: 'Mark today’s workout done on Routine/Health to auto-complete this streak!',
      tracker: activity.workout,
      accent: '#ea580c',
      accentEnd: '#f59e0b',
      soft: '#ffedd5',
      autoSynced: autoFlags.workout,
      sourceLabel: 'Gym',
      onOpenSource: onNavigate ? () => onNavigate('routine') : undefined,
      onToggle: () => toggleActivity('workout'),
    },
    {
      id: 'playing',
      group: 'activity' as const,
      title: 'Playing / Activity',
      subtitle: 'Sports & outdoor play',
      emoji: '🏸',
      tip: 'Cricket, football, badminton, cycling — any fun movement counts!',
      tracker: activity.playing,
      accent: '#db2777',
      accentEnd: '#7c5cff',
      soft: '#fce7f3',
      autoSynced: false,
      onToggle: () => toggleActivity('playing'),
    },
  ];

  const visibleCards = cards.filter((c) => filter === 'all' || c.group === filter);
  const doneTodayCount = cards.filter((c) => c.tracker.doneToday).length;
  const combinedDays = cards.reduce((sum, c) => sum + c.tracker.streak, 0);
  const bestCombo = Math.max(...cards.map((c) => c.tracker.bestStreak));
  const weekTotal = cards.reduce((sum, c) => sum + c.tracker.week.filter(Boolean).length, 0);

  const weekData = DAY_LABELS.map((day, idx) => ({
    day,
    Wellness: (journalStreak.week[idx] ? 1 : 0) + (noSugar.week[idx] ? 1 : 0),
    Activity:
      (activity.walking.week[idx] ? 1 : 0) +
      (activity.running.week[idx] ? 1 : 0) +
      (activity.workout.week[idx] ? 1 : 0) +
      (activity.playing.week[idx] ? 1 : 0),
  }));

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <FireBurst burstKey={burstKey} />

      <PageHeroBanner
        theme="streaks"
        tall
        eyebrow="Streaks & Check-ins"
        title="Keep the Flame Alive"
        subtitle="Walking, Running & Workout auto-sync from Health! Flip any card for milestone trophies."
        milestones={[
          {
            label: 'Done today',
            value: `${doneTodayCount}/6`,
            pct: Math.round((doneTodayCount / 6) * 100),
          },
          {
            label: 'Active days',
            value: `${combinedDays}d`,
            pct: Math.min(100, combinedDays * 2),
          },
          {
            label: 'Best ever',
            value: `${bestCombo}d`,
            pct: 100,
          },
        ]}
        action={
          onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[#4c1d95] shadow-lg transition hover:scale-105"
            >
              <Footprints className="h-4 w-4 text-[#0e9f6e]" />
              Open Health
              <ArrowUpRight className="h-4 w-4" />
            </button>
          ) : undefined
        }
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="flex items-center gap-2 rounded-2xl border border-amber-300/70 bg-gradient-to-r from-[#fffbeb] via-[#fff1f2] to-[#f5f3ff] px-4 py-3 text-xs font-extrabold text-[#9a3412] shadow-md"
          >
            <Sparkles className="h-4 w-4 text-[#f97316]" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vibrant Alive Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Done today',
            value: `${doneTodayCount}/6`,
            sub: doneTodayCount === 6 ? 'Perfect sweep!' : 'Keep checking in',
            bg: 'from-[#dcfce7] to-[#bbf7d0]/60 dark:from-[#123326] dark:to-[#10261e]',
            accent: '#0e9f6e',
            icon: Check,
          },
          {
            label: 'Combined days',
            value: `${combinedDays}`,
            sub: 'Total flame power',
            bg: 'from-[#ffedd5] to-[#fed7aa]/60 dark:from-[#3a2315] dark:to-[#2e1c12]',
            accent: '#ea580c',
            icon: Flame,
          },
          {
            label: 'This week',
            value: `${weekTotal}/42`,
            sub: 'Check-ins logged',
            bg: 'from-[#ede9fe] to-[#ddd6fe]/60 dark:from-[#261d4a] dark:to-[#1d1738]',
            accent: '#7c5cff',
            icon: Zap,
          },
          {
            label: 'Best streak',
            value: `${bestCombo}d`,
            sub: 'Personal record',
            bg: 'from-[#fce7f3] to-[#fbcfe8]/60 dark:from-[#3a1c2e] dark:to-[#2e1624]',
            accent: '#db2777',
            icon: Award,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              whileHover={{ y: -3, scale: 1.015 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className={`rounded-[22px] border border-[var(--dl-line)] bg-gradient-to-br ${card.bg} p-4 shadow-sm`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wide pk-text-muted">
                  {card.label}
                </span>
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 shadow-sm dark:bg-white/10"
                  style={{ color: card.accent }}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-serif-display text-[30px] leading-none tabular-nums" style={{ color: card.accent }}>
                {card.value}
              </p>
              <p className="mt-1 text-[11px] font-medium pk-text-muted">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap gap-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-1">
          {([
            { id: 'all', label: 'All (6)' },
            { id: 'wellness', label: 'Wellness (2)' },
            { id: 'activity', label: 'Activity (4)' },
          ] as const).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition-colors ${
                  active ? 'text-white' : 'text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="streakCategoryPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#7c5cff] to-[#e5486a] shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold pk-text-muted">
          ⚡ Walking, Running &amp; Workout auto-complete when logged in Health
        </span>
      </div>

      {/* 3D Flip Streak Cards Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {visibleCards.map((c) => (
          <StreakFlipCard
            key={c.id}
            title={c.title}
            subtitle={c.subtitle}
            tip={c.tip}
            emoji={c.emoji}
            tracker={c.tracker}
            accent={c.accent}
            accentEnd={c.accentEnd}
            soft={c.soft}
            autoSynced={c.autoSynced}
            sourceLabel={c.sourceLabel}
            onOpenSource={c.onOpenSource}
            onToggle={c.onToggle}
            onCelebrate={fireCelebrate}
          />
        ))}
      </div>

      {/* Weekly Flame Consistency Chart (no tilt on graphs!) */}
      <section data-no-tilt className="dl-card rounded-[26px] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-[25px] leading-none">Weekly consistency</h2>
            <p className="mt-1 text-xs pk-text-muted">
              Daily Wellness (2) + Activity (4) streaks completed across the week
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#7c5cff]" />
              Wellness
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0e9f6e]" />
              Activity
            </span>
          </div>
        </div>

        <div className="h-[200px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e4e7f1" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8a91ab', fontSize: 11.5, fontWeight: 600 }}
              />
              <YAxis
                domain={[0, 4]}
                ticks={[0, 1, 2, 3, 4]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8a91ab', fontSize: 10 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(124, 92, 255, 0.06)', radius: 8 }}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e4e7f1',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="Wellness" fill="#7c5cff" radius={[8, 8, 4, 4]} maxBarSize={24} />
              <Bar dataKey="Activity" fill="#0e9f6e" radius={[8, 8, 4, 4]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
