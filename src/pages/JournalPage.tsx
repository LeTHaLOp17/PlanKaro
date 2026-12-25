import { useState } from 'react';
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
  RotateCw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { FlameIcon } from '../components/FlameIcon';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { StreakTracker, TabKey } from '../types';

interface JournalPageProps {
  journalStreak: StreakTracker;
  noSugar: StreakTracker;
  onToggleJournalToday: () => void;
  onToggleNoSugarToday: () => void;
  onNavigate?: (tab: TabKey) => void;
}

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
  const colors = ['#f97316', '#facc15', '#e5486a', '#7c5cff', '#fb923c', '#0e9f6e'];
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
  tracker,
  accent,
  accentEnd,
  soft,
  onToggle,
  onCelebrate,
}: {
  title: string;
  subtitle: string;
  tip: string;
  tracker: StreakTracker;
  accent: string;
  accentEnd: string;
  soft: string;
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
      onCelebrate(`🔥 ${title.replace('?', '')} locked in! Keep the flame burning!`);
    }
  };

  return (
    <div
      data-no-tilt
      className="group h-[340px] cursor-pointer [perspective:1300px]"
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 185, damping: 22 }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* ── FRONT: Live Flame Card ── */}
        <div
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-[var(--dl-line)] p-6 shadow-[0_18px_40px_-24px_rgba(14,21,48,0.4)] transition-shadow group-hover:shadow-[0_26px_54px_-20px_rgba(249,115,22,0.3)] [backface-visibility:hidden]"
          style={{
            background: tracker.doneToday
              ? `linear-gradient(145deg, ${soft} 0%, var(--dl-surface) 92%)`
              : 'var(--dl-surface)',
          }}
        >
          {/* Top header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                style={{ backgroundColor: soft, color: accent }}
              >
                <Zap className="h-3 w-3" />
                {subtitle}
              </span>
              <h2 className="mt-2 font-serif-display text-[30px] leading-none text-[var(--dl-ink)]">
                {title}
              </h2>
            </div>

            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleTick}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-xs font-extrabold text-white shadow-md transition hover:opacity-95"
              style={{
                background: tracker.doneToday
                  ? 'linear-gradient(135deg, #0e9f6e, #059669)'
                  : `linear-gradient(135deg, ${accent}, ${accentEnd})`,
              }}
            >
              <Check className="h-4 w-4 stroke-[3]" />
              {tracker.doneToday ? 'Done today' : 'Mark done'}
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
              <FlameIcon size={40} active={tracker.streak > 0} />
            </motion.div>
            <div>
              <p className="font-serif-display text-[48px] leading-none tabular-nums" style={{ color: accent }}>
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
            <div className="mb-2 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider pk-text-muted">
              <span>This week</span>
              <span className="inline-flex items-center gap-1 normal-case tracking-normal text-[#3451e8]">
                <RotateCw className="h-3 w-3 transition-transform duration-500 group-hover:rotate-180" />
                Tap card for trophies
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_SHORT.map((d, i) => {
                const on = tracker.week[i];
                return (
                  <motion.div
                    key={i}
                    whileHover={{ y: -2, scale: 1.06 }}
                    className="flex h-11 flex-col items-center justify-center rounded-xl text-[11px] font-extrabold shadow-sm"
                    style={
                      on
                        ? { background: `linear-gradient(145deg, ${accent}, ${accentEnd})`, color: '#fff' }
                        : { backgroundColor: 'var(--dl-surface-2)', color: 'var(--dl-ink-3)' }
                    }
                  >
                    {on ? <FlameIcon size={16} active /> : <span>{d}</span>}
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
}: JournalPageProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [toast, setToast] = useState('');

  const fireCelebrate = (msg: string) => {
    setBurstKey((k) => k + 1);
    setToast(msg);
    window.setTimeout(() => setToast(''), 3800);
  };

  const doneTodayCount = (journalStreak.doneToday ? 1 : 0) + (noSugar.doneToday ? 1 : 0);
  const bestCombo = Math.max(journalStreak.bestStreak, noSugar.bestStreak);
  const weekData = DAY_LABELS.map((day, idx) => ({
    day,
    Journal: journalStreak.week[idx] ? 1 : 0,
    NoSugar: noSugar.week[idx] ? 1 : 0,
  }));
  const weekTotal =
    journalStreak.week.filter(Boolean).length + noSugar.week.filter(Boolean).length;

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <FireBurst burstKey={burstKey} />

      <PageHeroBanner
        theme="journal"
        tall
        eyebrow="Streaks & Check-ins"
        title="Keep the Flame Alive"
        subtitle="Flip cards to inspect milestone trophies, tick today's check-ins, and build unstoppable daily streaks."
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
            label: 'Best ever',
            value: `${bestCombo}d`,
            pct: 100,
          },
        ]}
        action={
          onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate('aaj')}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[#4c1d95] shadow-lg transition hover:scale-105"
            >
              Back to Home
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
            value: `${doneTodayCount}/2`,
            sub: doneTodayCount === 2 ? 'Perfect day!' : 'Tick your streaks below',
            bg: 'from-[#dcfce7] to-[#bbf7d0]/60 dark:from-[#123326] dark:to-[#10261e]',
            accent: '#0e9f6e',
            icon: Check,
          },
          {
            label: 'Combined days',
            value: `${journalStreak.streak + noSugar.streak}`,
            sub: 'Active flame power',
            bg: 'from-[#ffedd5] to-[#fed7aa]/60 dark:from-[#3a2315] dark:to-[#2e1c12]',
            accent: '#ea580c',
            icon: Flame,
          },
          {
            label: 'This week',
            value: `${weekTotal}/14`,
            sub: 'Total check-ins',
            bg: 'from-[#ede9fe] to-[#ddd6fe]/60 dark:from-[#261d4a] dark:to-[#1d1738]',
            accent: '#7c5cff',
            icon: Zap,
          },
          {
            label: 'Best combo',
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

      {/* 3D Flip Streak Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        <StreakFlipCard
          title="Journal written today?"
          subtitle="Follow-up check-in"
          tip="Just 3 bullet points before bed keeps the habit effortless."
          tracker={journalStreak}
          accent="#7c5cff"
          accentEnd="#4f46e5"
          soft="#efeaff"
          onToggle={onToggleJournalToday}
          onCelebrate={fireCelebrate}
        />

        <StreakFlipCard
          title="No Sugar today?"
          subtitle="Clean eating streak"
          tip="Swap sugary drinks with cold lemon water when cravings hit."
          tracker={noSugar}
          accent="#e5486a"
          accentEnd="#f97316"
          soft="#ffe8ee"
          onToggle={onToggleNoSugarToday}
          onCelebrate={fireCelebrate}
        />
      </div>

      {/* Weekly Flame Consistency Chart (no tilt on graphs!) */}
      <section data-no-tilt className="dl-card rounded-[26px] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-[25px] leading-none">Weekly consistency</h2>
            <p className="mt-1 text-xs pk-text-muted">
              Journal &amp; No Sugar check-ins across the last 7 days
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#7c5cff]" />
              Journal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5486a]" />
              No Sugar
            </span>
          </div>
        </div>

        <div className="h-[190px] w-full min-w-0">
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
                domain={[0, 1]}
                ticks={[0, 1]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8a91ab', fontSize: 10 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(124, 92, 255, 0.06)', radius: 8 }}
                formatter={(val) => (val === 1 ? 'Done ✓' : 'Missed')}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e4e7f1',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="Journal" fill="#7c5cff" radius={[8, 8, 4, 4]} maxBarSize={24} />
              <Bar dataKey="NoSugar" fill="#e5486a" radius={[8, 8, 4, 4]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
