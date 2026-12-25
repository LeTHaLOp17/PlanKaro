import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Heart,
  PenLine,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { getLocalDateKey } from '../lib/schedule';
import type { JournalMood, TabKey } from '../types';

const MOOD_META: Record<
  JournalMood,
  { label: string; score: number; color: string; soft: string; text: string }
> = {
  stressed: { label: 'Rough', score: 1, color: '#e5486a', soft: '#ffe8ee', text: '#c2294b' },
  low: { label: 'Low', score: 2, color: '#ff8a65', soft: '#ffeee6', text: '#c84b26' },
  okay: { label: 'Okay', score: 3, color: '#ffc53d', soft: '#fff3d1', text: '#a36b00' },
  good: { label: 'Good', score: 4, color: '#1d8fe1', soft: '#e3f1ff', text: '#1168a8' },
  great: { label: 'Great', score: 5, color: '#0e9f6e', soft: '#e0f6ec', text: '#097550' },
};

const MOOD_ORDER: JournalMood[] = ['stressed', 'low', 'okay', 'good', 'great'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  text: string;
  mood: JournalMood;
  tags: string[];
}

const ENTRIES_KEY = 'plankaro_mood_entries_v1';
const GRAT_KEY = 'plankaro_three_good_v1';

const SEED_ENTRIES: MoodEntry[] = [
  {
    id: 'me1',
    date: '2026-12-17',
    title: 'The deck finally has a spine',
    text: 'Moved the customer quote to slide one and everything after it made sense. Stop opening with charts.',
    mood: 'good',
    tags: ['work', 'win'],
  },
  {
    id: 'me2',
    date: '2026-12-15',
    title: 'Slow Monday',
    text: 'Woke tired, skipped the run, did a short walk instead. That was enough. Early night.',
    mood: 'low',
    tags: ['rest'],
  },
  {
    id: 'me3',
    date: '2026-12-13',
    title: 'Market with Ana',
    text: 'Bought too many oranges and a small blue bowl. We talked about the ceramics class for an hour.',
    mood: 'great',
    tags: ['friends', 'weekend'],
  },
  {
    id: 'me4',
    date: '2026-12-10',
    title: 'Chapter 3 draft',
    text: 'Wrote 1,800 words at the library. The harbour scene still needs a reason to exist.',
    mood: 'good',
    tags: ['writing'],
  },
  {
    id: 'me5',
    date: '2026-12-06',
    title: 'Saying no',
    text: 'Turned down the weekend workshop. Felt guilty for ten minutes, then relieved for the rest of the day.',
    mood: 'okay',
    tags: ['boundaries'],
  },
];

const SEED_GRAT: Record<string, [string, string, string]> = {
  '2026-01-02': [
    'The plants put out new leaves',
    'Yoga felt easy today',
    'Fixed the wobbly chair',
  ],
};

function loadEntries(): MoodEntry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MoodEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_ENTRIES;
}

function loadGrat(): Record<string, [string, string, string]> {
  try {
    const raw = localStorage.getItem(GRAT_KEY);
    if (raw) return JSON.parse(raw) as Record<string, [string, string, string]>;
  } catch {
    // ignore
  }
  return SEED_GRAT;
}

// Deterministic demo fill for days in the current year that aren't logged yet
// so the year-in-pixels grid feels alive and rich immediately (real user logs always override!)
function seededDemoMood(year: number, monthIdx: number, day: number): JournalMood | null {
  const today = new Date();
  const cellDate = new Date(year, monthIdx, day);
  if (cellDate > today) return null;
  const seed = (year * 37 + monthIdx * 31 + day * 17) % 100;
  if (seed < 9) return null;
  const wave = Math.sin(((monthIdx * 30 + day - 45) / 365) * Math.PI * 2);
  const score = Math.max(
    0,
    Math.min(4, Math.round(2.4 + wave * 0.65 + ((seed % 7) - 3) * 0.55)),
  );
  return MOOD_ORDER[score];
}

function formatLongDate(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

function formatShortDate(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function shiftDateKey(dateKey: string, delta: number): string {
  const d = new Date(`${dateKey}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return getLocalDateKey(d);
}

/* ── Spotlight Card ───────────────────────────────────────────────────────── */
function SpotlightCard({
  children,
  className = '',
  glow = 'rgba(124, 92, 255, 0.12)',
}: {
  children: React.ReactNode;
  className?: string;
  glow?: string;
}) {
  const [spot, setSpot] = useState({ x: 0, y: 0, on: false });
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setSpot({ x: e.clientX - r.left, y: e.clientY - r.top, on: true });
      }}
      onMouseLeave={() => setSpot((s) => ({ ...s, on: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: spot.on ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, ${glow}, transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function MoodHeatmapPage({
  moodLog,
  onSetMoodForDate,
  onNavigate,
}: {
  moodLog: Record<string, JournalMood>;
  onSetMoodForDate: (dateKey: string, mood: JournalMood) => void;
  onNavigate?: (tab: TabKey) => void;
}) {
  const todayKey = getLocalDateKey();
  const year = new Date().getFullYear();

  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [moodFilter, setMoodFilter] = useState<JournalMood | 'all'>('all');
  const [entries, setEntries] = useState<MoodEntry[]>(loadEntries);
  const [gratMap, setGratMap] = useState<Record<string, [string, string, string]>>(loadGrat);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  // Composer state
  const [draftTitle, setDraftTitle] = useState('');
  const [draftText, setDraftText] = useState('');
  const [draftTags, setDraftTags] = useState('');
  const [draftMood, setDraftMood] = useState<JournalMood>('good');

  useEffect(() => {
    try {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(GRAT_KEY, JSON.stringify(gratMap));
    } catch {
      // ignore
    }
  }, [gratMap]);

  // Combined mood map: real user logs override demo seed
  const fullYearMoods = useMemo(() => {
    const map: Record<string, JournalMood> = {};
    for (let m = 0; m < 12; m++) {
      const days = new Date(year, m + 1, 0).getDate();
      for (let d = 1; d <= days; d++) {
        const key = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const real = moodLog[key];
        if (real) {
          map[key] = real;
        } else {
          const demo = seededDemoMood(year, m, d);
          if (demo) map[key] = demo;
        }
      }
    }
    return map;
  }, [moodLog, year]);

  // Mood counts for legend filter pills
  const counts = useMemo(() => {
    const c: Record<JournalMood, number> = { stressed: 0, low: 0, okay: 0, good: 0, great: 0 };
    Object.values(fullYearMoods).forEach((m) => {
      c[m] += 1;
    });
    return c;
  }, [fullYearMoods]);

  const loggedCount = Object.keys(fullYearMoods).length;
  const goodDaysYear = counts.good + counts.great;

  // Last 30 days chart data
  const chartData = useMemo(() => {
    const pts: { key: string; label: string; longDate: string; score: number; mood: JournalMood }[] = [];
    for (let i = 29; i >= 0; i--) {
      const k = shiftDateKey(todayKey, -i);
      const m = fullYearMoods[k] ?? 'okay';
      pts.push({
        key: k,
        label: i === 0 ? 'Today' : formatShortDate(k),
        longDate: formatLongDate(k),
        score: MOOD_META[m].score,
        mood: m,
      });
    }
    return pts;
  }, [fullYearMoods, todayKey]);

  const avg30 = useMemo(() => {
    if (!chartData.length) return '0.0';
    return (chartData.reduce((s, p) => s + p.score, 0) / chartData.length).toFixed(1);
  }, [chartData]);

  const goodDays30 = useMemo(
    () => chartData.filter((p) => p.mood === 'good' || p.mood === 'great').length,
    [chartData],
  );

  // Three good things for selected date
  const lines = gratMap[selectedDate] ?? [
    selectedDate === todayKey ? 'Started making real progress today' : '',
    '',
    '',
  ];
  const selectedMood = fullYearMoods[selectedDate] ?? moodLog[selectedDate] ?? null;

  const updateLine = (idx: 0 | 1 | 2, val: string) => {
    setGratMap((prev) => {
      const curr: [string, string, string] = prev[selectedDate]
        ? [...prev[selectedDate]] as [string, string, string]
        : ['', '', ''];
      curr[idx] = val;
      return { ...prev, [selectedDate]: curr };
    });
  };

  // All tags from entries
  const allTags = useMemo(() => {
    const s = new Set<string>(['work', 'win', 'rest', 'friends', 'weekend', 'writing', 'boundaries']);
    entries.forEach((e) => e.tags.forEach((t) => s.add(t)));
    return Array.from(s);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (activeTag && !e.tags.includes(activeTag)) return false;
      if (moodFilter !== 'all' && e.mood !== moodFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.text.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q.replace('#', '')))
      );
    });
  }, [entries, searchQuery, activeTag, moodFilter]);

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftText.trim()) return;
    const tags = draftTags
      .split(/[\s,]+/)
      .map((t) => t.replace('#', '').trim().toLowerCase())
      .filter(Boolean);
    const created: MoodEntry = {
      id: crypto.randomUUID(),
      date: selectedDate,
      title: draftTitle.trim(),
      text: draftText.trim(),
      mood: draftMood,
      tags: tags.length ? tags : ['daily'],
    };
    setEntries((prev) => [created, ...prev]);
    onSetMoodForDate(selectedDate, draftMood);
    setDraftTitle('');
    setDraftText('');
    setDraftTags('');
    setComposerOpen(false);
  };

  const toggleFilter = (m: JournalMood) => {
    setMoodFilter((curr) => (curr === m ? 'all' : m));
  };

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <PageHeroBanner
        theme="journal"
        tall
        eyebrow="Year in Pixels & Reflections"
        title={`${year} in pixels`}
        subtitle="Filter by mood color to relive your best days, write three good things, and keep every entry searchable."
        milestones={[
          { label: 'Days logged', value: `${loggedCount}`, pct: Math.min(100, (loggedCount / 365) * 100) },
          { label: 'Good & Great', value: `${goodDaysYear}d`, pct: Math.min(100, Math.round((goodDaysYear / Math.max(1, loggedCount)) * 100)) },
          { label: '30d avg', value: avg30, pct: (Number(avg30) / 5) * 100 },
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

      {/* 1. THREE GOOD THINGS + MOOD LAST 30 DAYS (matches screenshot 1) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Three Good Things Ruled Notebook Card */}
        <SpotlightCard
          glow="rgba(229, 72, 106, 0.14)"
          className="dl-card rounded-[26px] p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ffe8ee] text-[#e5486a]">
                <Heart className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Three good things</h2>
                <p className="mt-1 text-xs pk-text-muted">A small daily habit that adds up</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] hover:bg-[var(--dl-surface-2)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(todayKey)}
                className="h-8 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-bold hover:bg-[var(--dl-surface-2)]"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next day"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] hover:bg-[var(--dl-surface-2)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Notebook ruled paper */}
          <div className="relative mt-5 overflow-hidden rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface)] shadow-inner">
            <div className="pointer-events-none absolute top-0 bottom-0 left-9 w-[1.5px] bg-[#ffccd7] dark:bg-[#e5486a]/40" />
            <div className="flex items-center justify-between border-b border-[var(--dl-line)] px-4 py-3 pl-12">
              <h3 className="font-serif-display text-[22px] leading-none">
                {formatLongDate(selectedDate)}
              </h3>
              {selectedMood ? (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: MOOD_META[selectedMood].soft,
                    color: MOOD_META[selectedMood].text,
                  }}
                >
                  {MOOD_META[selectedMood].label}
                </span>
              ) : (
                <span className="rounded-full bg-[var(--dl-surface-2)] px-2.5 py-0.5 text-[10.5px] font-semibold pk-text-muted">
                  Unlogged
                </span>
              )}
            </div>

            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 border-b border-[var(--dl-line)]/70 px-4 py-3 last:border-b-0"
              >
                <span className="w-4 text-center font-serif-display text-[17px] text-[#e5486a]/75">
                  {i + 1}
                </span>
                <input
                  type="text"
                  value={lines[i]}
                  onChange={(e) => updateLine(i as 0 | 1 | 2, e.target.value)}
                  placeholder="Write one small good thing..."
                  className="w-full bg-transparent pl-2 text-[13.5px] font-medium outline-none placeholder:text-[var(--dl-ink-3)]/70"
                />
              </div>
            ))}
          </div>

          {/* Quick mood switcher for the selected date (syncs live to Home!) */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {MOOD_ORDER.map((m) => {
              const active = selectedMood === m;
              return (
                <motion.button
                  key={m}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => onSetMoodForDate(selectedDate, m)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold transition ${
                    active ? 'scale-105 shadow-sm' : 'border-[var(--dl-line)] bg-[var(--dl-surface)] hover:bg-[var(--dl-surface-2)]'
                  }`}
                  style={
                    active
                      ? { backgroundColor: MOOD_META[m].soft, borderColor: MOOD_META[m].color, color: MOOD_META[m].text }
                      : undefined
                  }
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: MOOD_META[m].color }} />
                  {MOOD_META[m].label}
                </motion.button>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Mood, Last 30 Days Gradient Chart */}
        <section data-no-tilt className="dl-card rounded-[26px] p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e3f1ff] text-[#1d8fe1]">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Mood, last 30 days</h2>
                <p className="mt-1 text-xs pk-text-muted">Hover the line. Tap a day to open it.</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/70 px-3.5 py-2">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold pk-text-muted">
                  <span className="h-2 w-2 rounded-full bg-[#1d8fe1]" />
                  Average
                </p>
                <p className="mt-0.5 font-serif-display text-[26px] leading-none tabular-nums">{avg30}</p>
              </div>
              <div className="rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)]/70 px-3.5 py-2">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold pk-text-muted">
                  <span className="h-2 w-2 rounded-full bg-[#0e9f6e]" />
                  Good days
                </p>
                <p className="mt-0.5 font-serif-display text-[26px] leading-none tabular-nums">{goodDays30}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 16, right: 12, left: -24, bottom: 0 }}
                onClick={(state) => {
                  const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                  if (idx >= 0 && chartData[idx]) setSelectedDate(chartData[idx].key);
                }}
              >
                <defs>
                  <linearGradient id="moodLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3451e8" />
                    <stop offset="65%" stopColor="#7c5cff" />
                    <stop offset="100%" stopColor="#e5486a" />
                  </linearGradient>
                  <linearGradient id="moodFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c5cff" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#7c5cff" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e4e7f1" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={6}
                  tick={{ fill: '#8a91ab', fontSize: 11, fontWeight: 600 }}
                />
                <YAxis domain={[1, 5]} hide />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as (typeof chartData)[number];
                    return (
                      <div className="rounded-xl bg-[#0e1530] px-3.5 py-2 text-xs text-white shadow-xl">
                        <p className="font-bold">{p.longDate}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 opacity-90">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: MOOD_META[p.mood].color }}
                          />
                          Felt {MOOD_META[p.mood].label.toLowerCase()}
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="url(#moodLineGrad)"
                  strokeWidth={3}
                  fill="url(#moodFillGrad)"
                  dot={(props) => {
                    const { cx, cy, payload } = props as {
                      cx?: number;
                      cy?: number;
                      payload?: (typeof chartData)[number];
                    };
                    if (cx == null || cy == null || !payload) return <g key="empty" />;
                    return (
                      <circle
                        key={payload.key}
                        cx={cx}
                        cy={cy}
                        r={payload.key === selectedDate ? 6 : 3.2}
                        fill={MOOD_META[payload.mood].color}
                        stroke="#ffffff"
                        strokeWidth={1.8}
                      />
                    );
                  }}
                  activeDot={{ r: 7, strokeWidth: 2.5, stroke: '#ffffff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 2. 2026 IN PIXELS FULL-YEAR HEATMAP WITH CLICKABLE COLOR FILTER (matches screenshot 2!) */}
      <section data-no-tilt className="dl-card rounded-[26px] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#efeaff] text-[#7c5cff]">
              <Grid3X3 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[26px] leading-none">{year} in pixels</h2>
              <p className="mt-1 text-xs pk-text-muted">
                {loggedCount} days logged · click any mood color below to spotlight only those days
              </p>
            </div>
          </div>

          {moodFilter !== 'all' && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              type="button"
              onClick={() => setMoodFilter('all')}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm"
              style={{
                backgroundColor: MOOD_META[moodFilter].soft,
                color: MOOD_META[moodFilter].text,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Showing {MOOD_META[moodFilter].label} ({counts[moodFilter]})
              <X className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </div>

        {/* Horizontal 12-row Jan..Dec pixel matrix */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[780px] space-y-1.5">
            {MONTHS.map((label, monthIdx) => {
              const days = new Date(year, monthIdx + 1, 0).getDate();
              return (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-8 shrink-0 text-[11px] font-bold pk-text-muted">{label}</span>
                  <div className="grid flex-1 grid-cols-31 gap-1.5" style={{ gridTemplateColumns: 'repeat(31, minmax(0, 1fr))' }}>
                    {Array.from({ length: 31 }, (_, dayIdx) => {
                      const day = dayIdx + 1;
                      if (day > days) return <span key={dayIdx} className="aspect-square" />;
                      const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      const mood = fullYearMoods[key];
                      const isToday = key === todayKey;
                      const isSelected = key === selectedDate;
                      const isFuture = key > todayKey;
                      const matchesFilter = moodFilter === 'all' || mood === moodFilter;

                      return (
                        <motion.button
                          key={key}
                          type="button"
                          whileHover={{ scale: 1.28, zIndex: 20 }}
                          onClick={() => setSelectedDate(key)}
                          title={`${formatLongDate(key)}: ${mood ? MOOD_META[mood].label : isFuture ? 'Future' : 'Unlogged'}`}
                          className={`aspect-square w-full rounded-[6px] transition-all duration-200 ${
                            isToday
                              ? 'ring-2 ring-[#0e1530] ring-offset-1 dark:ring-white'
                              : isSelected
                                ? 'ring-2 ring-[#3451e8] ring-offset-1'
                                : ''
                          } ${isFuture ? 'border border-dashed border-[#cfd5e6] dark:border-white/15' : ''}`}
                          style={{
                            backgroundColor: isFuture
                              ? 'transparent'
                              : mood
                                ? MOOD_META[mood].color
                                : 'rgba(138, 145, 171, 0.14)',
                            opacity: isFuture ? 0.5 : matchesFilter ? 1 : 0.12,
                            transform: moodFilter !== 'all' && mood === moodFilter ? 'scale(1.06)' : undefined,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clickable Mood Legend Filter Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dl-line)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {MOOD_ORDER.map((m) => {
              const active = moodFilter === m;
              return (
                <motion.button
                  key={m}
                  whileTap={{ scale: 0.93 }}
                  type="button"
                  onClick={() => toggleFilter(m)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                    active
                      ? 'scale-105 shadow-sm'
                      : moodFilter === 'all'
                        ? 'border-transparent hover:border-[var(--dl-line)] hover:bg-[var(--dl-surface-2)]'
                        : 'border-transparent opacity-45 hover:opacity-85'
                  }`}
                  style={
                    active
                      ? { backgroundColor: MOOD_META[m].soft, borderColor: MOOD_META[m].color, color: MOOD_META[m].text }
                      : undefined
                  }
                >
                  <span
                    className="h-3 w-3 rounded-[4px]"
                    style={{ backgroundColor: MOOD_META[m].color }}
                  />
                  <span>{MOOD_META[m].label}</span>
                  <span className="tabular-nums opacity-75">{counts[m]}</span>
                </motion.button>
              );
            })}
          </div>

          <span className="text-[11px] font-medium pk-text-muted">
            {moodFilter === 'all'
              ? 'Feeling low? Click Great or Good to spotlight happy days ✨'
              : 'Click the active mood again to show all days'}
          </span>
        </div>
      </section>

      {/* 3. ENTRIES WITH SEARCH, #TAG FILTERS & + WRITE COMPOSER (matches screenshot 1 bottom) */}
      <SpotlightCard
        glow="rgba(52, 81, 232, 0.1)"
        className="dl-card rounded-[26px] p-5 sm:p-6"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ffe6f3] text-[#e0559b]">
                <PenLine className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[25px] leading-none">Entries</h2>
                <p className="mt-1 text-xs pk-text-muted">
                  {filteredEntries.length} of {entries.length} entries · search by word or #tag
                </p>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => setComposerOpen((o) => !o)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#3451e8] px-4 text-xs font-extrabold text-white shadow-sm hover:bg-[#2238c2]"
            >
              <PenLine className="h-3.5 w-3.5" />
              {composerOpen ? 'Close' : 'Write'}
            </motion.button>
          </div>

          {/* Inline Write Composer */}
          <AnimatePresence>
            {composerOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleSaveEntry}
                className="space-y-3 overflow-hidden rounded-2xl border border-[#c7d2fe] bg-[#f4f6ff] p-4 dark:border-[#3451e8]/40 dark:bg-[#192244]"
              >
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Entry title..."
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none focus:border-[#3451e8]"
                  />
                  <input
                    type="text"
                    placeholder="Tags (e.g. win, friends, rest)"
                    value={draftTags}
                    onChange={(e) => setDraftTags(e.target.value)}
                    className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8]"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  placeholder="How did today go? What stood out?"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  className="w-full resize-none rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] p-3 text-xs outline-none focus:border-[#3451e8]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {MOOD_ORDER.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDraftMood(m)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                          draftMood === m ? '' : 'border-[var(--dl-line)] bg-[var(--dl-surface)]'
                        }`}
                        style={
                          draftMood === m
                            ? { backgroundColor: MOOD_META[m].soft, borderColor: MOOD_META[m].color, color: MOOD_META[m].text }
                            : undefined
                        }
                      >
                        {MOOD_META[m].label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="h-9 rounded-full bg-[#0e9f6e] px-5 text-xs font-extrabold text-white shadow-sm hover:bg-[#0b855c]"
                  >
                    Save entry
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Search & #tag filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dl-ink-3)]" />
              <input
                type="text"
                placeholder="Search entries or #tags"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-full rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] pr-3 pl-9 text-xs outline-none focus:border-[#3451e8]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag((t) => (t === tag ? null : tag))}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all ${
                      active
                        ? 'bg-[#3451e8] text-white shadow-sm'
                        : 'bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:bg-[#e8ecff] hover:text-[#3451e8]'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Entry Cards Grid */}
          <div className="grid gap-3 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredEntries.map((entry) => {
                const meta = MOOD_META[entry.mood];
                return (
                  <motion.article
                    layout
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -2 }}
                    onClick={() => setSelectedDate(entry.date)}
                    className="relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface)] p-4 pl-5 shadow-sm transition-shadow hover:shadow-md"
                  >
                    {/* Left mood accent stripe */}
                    <span
                      className="absolute top-2 bottom-2 left-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif-display text-[21px] leading-tight text-[var(--dl-ink)]">
                        {entry.title}
                      </h3>
                      <span className="shrink-0 text-[11px] font-semibold pk-text-muted">
                        {formatShortDate(entry.date)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed pk-text-muted">{entry.text}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span style={{ color: meta.text }}>{meta.label}</span>
                      {entry.tags.map((t) => (
                        <span key={t} className="pk-text-muted">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>

            {filteredEntries.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-[var(--dl-line)] py-8 text-center text-xs pk-text-muted">
                No entries match this filter yet. Try clearing the search or mood filter!
              </div>
            )}
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
