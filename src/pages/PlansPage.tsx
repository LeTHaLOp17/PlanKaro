import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ClipboardCheck,
  Mountain,
  Plane,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { getLocalDateKey } from '../lib/schedule';
import type { Milestone, MilestoneCategory, PackingCategory, PlanKaroData, TabKey, Trip } from '../types';

type PlansTab = 'goals' | 'trips' | 'week' | 'review';

const CAT_COLORS: Record<MilestoneCategory, { bg: string; soft: string; label: string }> = {
  fitness: { bg: '#0e9f6e', soft: '#e0f6ec', label: 'Fitness' },
  career: { bg: '#3451e8', soft: '#e8ecff', label: 'Career' },
  study: { bg: '#7c5cff', soft: '#efeaff', label: 'Study' },
  money: { bg: '#1d8fe1', soft: '#e3f1ff', label: 'Money' },
  travel: { bg: '#e5486a', soft: '#ffe8ee', label: 'Travel' },
  personal: { bg: '#d48a00', soft: '#fff3d1', label: 'Personal' },
};

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const REVIEW_STORAGE_KEY = 'plankaro_weekly_reviews_v1';

interface WeeklyReviewEntry {
  id: string;
  weekLabel: string;
  word: string;
  tasks: string;
  focus: string;
  habits: string;
  wins: string;
  topThree: string;
}

function loadReviews(): WeeklyReviewEntry[] {
  try {
    const raw = localStorage.getItem(REVIEW_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WeeklyReviewEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    {
      id: 'rev-seed',
      weekLabel: 'Week 51 · 14 Dec',
      word: 'Steady',
      tasks: '18/22',
      focus: '19.5h',
      habits: '74%',
      wins: 'Hit my step goal 5 days in a row and finished the sprint deck.',
      topThree: 'Finish assignment · Long run 10k · Plan trip packing',
    },
  ];
}

function daysUntilIso(dateIso: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(`${dateIso}T00:00:00`).getTime();
  return Math.max(0, Math.round((target - today) / 86_400_000));
}

function PostcardArtwork({ variant }: { variant: number }) {
  if (variant % 3 === 0) {
    // Beach sunset postcard
    return (
      <svg viewBox="0 0 360 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pc-beach-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff9a76" />
            <stop offset="65%" stopColor="#ffd3a5" />
            <stop offset="100%" stopColor="#ffe7c2" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#pc-beach-sky)" />
        <circle cx="275" cy="112" r="40" fill="#ffed99" opacity="0.9" />
        <rect y="128" width="360" height="44" fill="#63b3ed" />
        <rect y="148" width="360" height="10" fill="#90cdf4" opacity="0.6" />
        <path d="M0 165 Q180 148 360 172 L360 220 L0 220 Z" fill="#e6c48a" />
        <path d="M0 182 Q180 168 360 190 L360 220 L0 220 Z" fill="#b79662" opacity="0.7" />
        {/* Sailboat */}
        <polygon points="212,138 212,118 228,138" fill="#ffffff" />
        <path d="M206 140 h26 l-5 6 h-16 z" fill="#ffffff" />
        {/* Palm */}
        <path d="M58 190 Q72 135 88 92" stroke="#8a5a32" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M88 92 Q62 72 42 86" stroke="#0e9f6e" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M88 92 Q115 68 134 86" stroke="#0e9f6e" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M88 92 Q78 58 102 52" stroke="#0b7a55" strokeWidth="6" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant % 3 === 1) {
    // Palace city postcard
    return (
      <svg viewBox="0 0 360 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pc-city-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff8ac6" />
            <stop offset="100%" stopColor="#ffd6ec" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#pc-city-sky)" />
        <circle cx="88" cy="70" r="28" fill="#fff5b8" opacity="0.92" />
        <rect y="140" width="360" height="80" fill="#5e92c8" />
        <rect y="160" width="360" height="60" fill="#3a608a" opacity="0.55" />
        {/* Palace silhouette */}
        <rect x="132" y="102" width="160" height="44" rx="4" fill="#ffffff" />
        <path d="M150 102 Q168 62 186 102 Z" fill="#ffffff" />
        <path d="M238 102 Q256 62 274 102 Z" fill="#ffffff" />
        <path d="M188 102 Q212 52 236 102 Z" fill="#fef0f7" />
        {[148, 170, 192, 214, 236, 258].map((x) => (
          <rect key={x} x={x} y="116" width="12" height="24" rx="6" fill="#ff8ac6" opacity="0.85" />
        ))}
      </svg>
    );
  }
  // Race / mountain finish postcard
  return (
    <svg viewBox="0 0 360 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pc-race-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72e0c0" />
          <stop offset="100%" stopColor="#d8f8ee" />
        </linearGradient>
      </defs>
      <rect width="360" height="220" fill="url(#pc-race-sky)" />
      <path d="M0 132 Q160 112 360 130 L360 220 L0 220 Z" fill="#54a36e" />
      <path d="M0 156 Q200 136 360 156 L360 220 L0 220 Z" fill="#3b7a52" opacity="0.8" />
      {/* Track */}
      <polygon points="150,220 220,220 250,126 196,126" fill="#9ea7b8" />
      <line x1="185" y1="220" x2="223" y2="126" stroke="#ffffff" strokeWidth="3" strokeDasharray="10 10" opacity="0.7" />
      {/* Finish gantry */}
      <rect x="190" y="72" width="6" height="58" fill="#186f54" />
      <rect x="256" y="72" width="6" height="58" fill="#186f54" />
      <rect x="184" y="64" width="84" height="22" rx="4" fill="#0e9f6e" />
      <text x="226" y="79" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">
        FINISH
      </text>
      {/* Flags */}
      <line x1="42" y1="140" x2="42" y2="108" stroke="#0e1530" strokeWidth="2" />
      <polygon points="42,108 66,115 42,122" fill="#ffc53d" />
      <line x1="78" y1="140" x2="78" y2="106" stroke="#0e1530" strokeWidth="2" />
      <polygon points="78,106 104,113 78,120" fill="#e5486a" />
    </svg>
  );
}

interface PlansPageProps {
  data: PlanKaroData;
  onAddMilestone: (m: Omit<Milestone, 'id' | 'createdAt'>) => void;
  onToggleMilestoneStep: (milestoneId: string, stepId: string) => void;
  onTogglePacking: (tripId: string, packingId: string) => void;
  onAddPackingItem?: (tripId: string, label: string, category: PackingCategory) => void;
  onNavigate: (tab: TabKey) => void;
}

export function PlansPage({
  data,
  onAddMilestone,
  onToggleMilestoneStep,
  onTogglePacking,
  onAddPackingItem,
  onNavigate,
}: PlansPageProps) {
  const [subTab, setSubTab] = useState<PlansTab>('goals');
  const [selectedGoalId, setSelectedGoalId] = useState<string>(data.milestones[0]?.id ?? '');
  const [addingGoal, setAddingGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState<MilestoneCategory>('personal');

  // Trips 3D flip state
  const [flippedTrips, setFlippedTrips] = useState<Record<string, boolean>>({});
  const [tripPackText, setTripPackText] = useState<Record<string, string>>({});

  // This week draggable board state (local plans layered with real items)
  const [boardPlans, setBoardPlans] = useState<
    { id: string; title: string; dayIdx: number; color: string }[]
  >(() => {
    const seeded = data.items
      .filter((i) => !i.deletedAt && i.status === 'active')
      .slice(0, 7)
      .map((i, idx) => ({
        id: i.id,
        title: i.title,
        dayIdx: idx % 7,
        color: ['#0e9f6e', '#3451e8', '#e0559b', '#7c5cff', '#d48a00', '#e5486a', '#1d8fe1'][
          idx % 7
        ],
      }));
    return seeded;
  });
  const [planInput, setPlanInput] = useState('');
  const [planDayIdx, setPlanDayIdx] = useState((new Date().getDay() + 6) % 7);
  const [dragPlanId, setDragPlanId] = useState<string | null>(null);

  // Weekly review state
  const [reviews, setReviews] = useState<WeeklyReviewEntry[]>(loadReviews);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [revWord, setRevWord] = useState('Focused');
  const [revWins, setRevWins] = useState('');
  const [revTopThree, setRevTopThree] = useState('');

  const goals = data.milestones;
  const activeGoal = goals.find((g) => g.id === selectedGoalId) ?? goals[0] ?? null;

  const overallPct = useMemo(() => {
    const total = goals.reduce((s, g) => s + g.steps.length, 0);
    const done = goals.reduce((s, g) => s + g.steps.filter((x) => x.done).length, 0);
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }, [goals]);

  const nextTrip = data.trips
    .map((t) => ({ ...t, days: daysUntilIso(t.startDate) }))
    .sort((a, b) => a.days - b.days)[0];

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const due = new Date();
    due.setMonth(due.getMonth() + 2);
    onAddMilestone({
      title: newGoalTitle.trim(),
      category: newGoalCategory,
      targetDate: getLocalDateKey(due),
      steps: [
        { id: crypto.randomUUID(), label: 'First small step', done: false },
        { id: crypto.randomUUID(), label: 'Halfway checkpoint', done: false },
        { id: crypto.randomUUID(), label: 'Finish line', done: false },
      ],
    });
    setNewGoalTitle('');
    setAddingGoal(false);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revWins.trim()) return;
    const doneCount = data.items.filter((i) => !i.deletedAt && i.status === 'done').length;
    const totalCount = Math.max(1, data.items.filter((i) => !i.deletedAt).length);
    const entry: WeeklyReviewEntry = {
      id: crypto.randomUUID(),
      weekLabel: `Week · ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`,
      word: revWord.trim() || 'Steady',
      tasks: `${doneCount}/${totalCount}`,
      focus: '14.2h',
      habits: `${Math.min(100, Math.max(40, overallPct))}%`,
      wins: revWins.trim(),
      topThree: revTopThree.trim() || 'Stay consistent · Protect focus time · Move daily',
    };
    const next = [entry, ...reviews];
    setReviews(next);
    localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(next));
    setRevWins('');
    setRevTopThree('');
    setReviewOpen(false);
  };

  // Mountain flag coordinates ascending the trail
  const FLAG_COORDS = [
    { x: 118, y: 274 },
    { x: 245, y: 222 },
    { x: 356, y: 162 },
    { x: 432, y: 112 },
    { x: 492, y: 66 },
  ];

  // Monthly chart: real live completed steps for the current month only (no dummy history)
  const currentMonthIdx = new Date().getMonth();
  const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const liveDoneSteps = goals.reduce((s, g) => s + g.steps.filter((x) => x.done).length, 0);
  const monthlyBars = MONTH_LABELS.map((_, idx) => (idx === currentMonthIdx ? liveDoneSteps : 0));
  const totalMilestonesYear = monthlyBars.reduce((a, b) => a + b, 0);
  const chartData = MONTH_LABELS.reduce<{ month: string; steps: number; total: number; isCurr: boolean }[]>(
    (acc, month, idx) => {
      const steps = monthlyBars[idx];
      const prevTotal = acc.length > 0 ? acc[acc.length - 1].total : 0;
      acc.push({ month, steps, total: prevTotal + steps, isCurr: idx === currentMonthIdx });
      return acc;
    },
    [],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6 pb-10"
    >
      {/* Animated Top Card Banner — matches Home DayScene craft with framer-motion */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -2 }}
        className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[26px] shadow-[0_20px_44px_-22px_rgba(14,21,48,0.45)] transition-shadow hover:shadow-[0_26px_52px_-20px_rgba(52,81,232,0.42)] sm:min-h-[300px]"
      >
        <svg viewBox="0 0 1100 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="plansHeroSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="48%" stopColor="#4f6bff" />
              <stop offset="100%" stopColor="#a8cbff" />
            </linearGradient>
          </defs>
          <rect width="1100" height="300" fill="url(#plansHeroSky)" />

          {/* Faint twinkling stars near top */}
          {[[120, 34], [240, 22], [460, 28], [690, 26], [820, 42], [960, 24]].map(([cx, cy], i) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy={cy}
              r={i % 2 === 0 ? 1.8 : 1.3}
              fill="#ffffff"
              animate={{ opacity: [0.2, 0.9, 0.2] }}
              transition={{ duration: 2.8 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          {/* Glowing rising sun + halo rings (locked cleanly to cx=620, cy=196) */}
          <motion.circle
            cx="620"
            cy="196"
            fill="#fef08a"
            animate={{ r: [92, 108, 92], opacity: [0.12, 0.24, 0.12] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="620"
            cy="196"
            fill="#fef08a"
            animate={{ r: [56, 66, 56], opacity: [0.22, 0.35, 0.22] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle cx="620" cy="196" r="30" fill="#fde047" />

          {/* Drifting clouds */}
          <motion.g
            fill="#fff"
            opacity="0.26"
            animate={{ x: [-40, 110, -40] }}
            transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="260" cy="64" rx="46" ry="15" />
            <ellipse cx="294" cy="58" rx="30" ry="16" />
            <ellipse cx="232" cy="68" rx="26" ry="11" />
          </motion.g>
          <motion.g
            fill="#fff"
            opacity="0.2"
            animate={{ x: [40, -100, 40] }}
            transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="760" cy="58" rx="38" ry="13" />
            <ellipse cx="788" cy="52" rx="24" ry="12" />
          </motion.g>

          {/* Gliding flock of birds */}
          <motion.g
            stroke="#ffffff"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            opacity="0.72"
            animate={{ x: [-120, 1160] }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          >
            <path d="M20 102 Q26 95 32 102 Q38 95 44 102" />
            <path d="M52 114 Q57 108 62 114 Q67 108 72 114" />
            <path d="M4 118 Q9 112 14 118 Q19 112 24 118" />
          </motion.g>

          {/* Distant sunny balloon */}
          <motion.g
            animate={{ y: [0, -8, 0], x: [0, -12, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="702" cy="112" rx="8" ry="9.5" fill="#fbbf24" />
            <line x1="699" y1="121" x2="700" y2="127" stroke="#fff" strokeWidth="1" opacity="0.8" />
            <line x1="705" y1="121" x2="704" y2="127" stroke="#fff" strokeWidth="1" opacity="0.8" />
            <rect x="699" y="127" width="6" height="4" rx="1" fill="#fde68a" />
          </motion.g>

          {/* Foreground coral hot-air balloon */}
          <motion.g
            animate={{ y: [0, -12, 0], x: [0, 20, 0] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="510" cy="118" rx="14" ry="16" fill="#f43f5e" />
            <ellipse cx="510" cy="118" rx="5.5" ry="16" fill="#fb7185" opacity="0.72" />
            <line x1="504" y1="133" x2="506" y2="143" stroke="#fff" strokeWidth="1.2" />
            <line x1="516" y1="133" x2="514" y2="143" stroke="#fff" strokeWidth="1.2" />
            <rect x="505" y="143" width="10" height="6" rx="1.5" fill="#fde68a" />
          </motion.g>

          {/* Snowy mountain range */}
          <polygon points="780,224 890,82 1000,224" fill="#475569" opacity="0.85" />
          <polygon points="890,82 860,122 878,116 890,130 904,116 920,122" fill="#fff" />
          <polygon points="710,224 762,138 814,224" fill="#64748b" opacity="0.82" />
          <polygon points="762,138 746,162 762,168 778,162" fill="#fff" />
          <polygon points="940,224 1005,126 1070,224" fill="#334155" opacity="0.78" />
          <polygon points="1005,126 986,154 1005,160 1024,154" fill="#fff" />

          {/* Anchored summit flag (local coords + CSS transformBox on cloth only) */}
          <g transform="translate(890, 84)">
            <line x1="0" y1="0" x2="0" y2="-30" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <motion.polygon
              points="0,-30 28,-22 0,-14"
              fill="#facc15"
              animate={{ scaleX: [1, 0.86, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
            />
          </g>

          {/* Green rolling ridges & winding trail */}
          <path d="M0,208 Q280,180 560,210 T1100,196 L1100,300 L0,300 Z" fill="#86efac" opacity="0.72" />
          <path d="M0,238 Q340,212 700,242 T1100,228 L1100,300 L0,300 Z" fill="#10b981" opacity="0.9" />
          <path d="M160,256 Q310,232 480,252 T850,242" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="8 8" opacity="0.55" />
          <path d="M0,266 Q380,250 760,268 T1100,258 L1100,300 L0,300 Z" fill="#1e3a8a" />

          {/* Little red-roof cabin on ridge */}
          <g>
            <rect x="330" y="216" width="28" height="22" rx="2" fill="#fff" />
            <polygon points="324,217 344,199 364,217" fill="#e5486a" />
            <rect x="340" y="226" width="8" height="12" fill="#3451e8" />
            <rect x="333" y="222" width="5" height="5" fill="#fde047" />
          </g>

          {/* Anchored pine trees sitting firmly on the green ridge */}
          {[70, 145, 225, 285, 415, 470, 685, 755, 835, 925, 1020].map((tx, i) => {
            const base = i % 2 === 0 ? 248 : 254;
            const h = i % 3 === 0 ? 28 : 22;
            return (
              <g key={tx} transform={`translate(${tx}, ${base})`}>
                <rect x="-1.5" y="-4" width="3" height="6" fill="#78350f" />
                <motion.polygon
                  points={`0,${-h} -9,-2 9,-2`}
                  fill={i % 2 === 0 ? '#065f46' : '#047857'}
                  animate={{ scaleY: [1, 1.04, 1] }}
                  transition={{ duration: 3.4 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
                />
              </g>
            );
          })}
        </svg>

        <div className="relative z-10 flex flex-col gap-4 p-6 text-white sm:flex-row sm:items-start sm:justify-between sm:p-8">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/85">
              Plans · Your year, step by step
            </p>
            <h1 className="font-serif-display mt-1 text-[44px] leading-[1.0] text-white sm:text-[54px]">
              Plans
            </h1>
            <p className="mt-1.5 max-w-md text-[13.5px] text-white/90">
              Goals as flags up the mountain, trips on flip postcards, and a weekly look back.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-white/15 p-1 backdrop-blur-md">
            {(
              [
                ['goals', 'Goals'],
                ['trips', 'Trips'],
                ['week', 'This week'],
                ['review', 'Review'],
              ] as const
            ).map(([id, label]) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all ${
                    active
                      ? 'bg-white text-[#0e1530] shadow-sm'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom frosted milestone chips */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5 px-6 pb-6 sm:flex sm:flex-wrap sm:px-8 sm:pb-7">
          {[
            { label: 'Mountain climb', value: `${overallPct}%`, pct: overallPct },
            { label: 'Goals active', value: `${goals.length}`, pct: Math.min(100, goals.length * 25) },
            {
              label: 'Next trip',
              value: nextTrip ? `${nextTrip.days}d` : '—',
              pct: nextTrip ? Math.max(12, 100 - Math.min(88, nextTrip.days)) : 0,
            },
          ].map((chip, idx) => (
            <motion.div
              key={chip.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.06, duration: 0.3 }}
              whileHover={{ y: -2, backgroundColor: 'rgba(255,255,255,0.22)' }}
              className="min-w-[140px] flex-1 rounded-2xl border border-white/25 bg-white/15 px-3.5 py-2.5 text-white backdrop-blur-md transition-colors sm:max-w-[210px]"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/80">
                <span>{chip.label}</span>
                <span className="tabular-nums text-white">{chip.value}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${chip.pct}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24, delay: 0.15 + idx * 0.06 }}
                  className="h-full rounded-full bg-white"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* TAB 1: GOALS MOUNTAIN */}
      {subTab === 'goals' && (
        <div className="space-y-5">
          <section className="dl-card grid overflow-hidden lg:grid-cols-12">
            {/* Interactive SVG Mountain — responsive height + larger animated hiker character */}
            <div className="relative aspect-[16/10] min-h-[260px] overflow-hidden bg-gradient-to-b from-[#6ab3ec] via-[#9ccff5] to-[#d9efff] sm:aspect-[16/9] lg:col-span-8 lg:aspect-auto lg:min-h-[390px]">
              <div className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-[#0e1530] shadow-sm">
                <Mountain className="h-3.5 w-3.5 text-[#0e9f6e]" />
                {overallPct}% of the way up
              </div>

              <svg viewBox="0 0 600 340" className="h-full w-full" preserveAspectRatio="xMidYMax slice">
                {/* Soft sun glow */}
                <circle cx="570" cy="48" r="85" fill="#fff5b8" opacity="0.45" />
                {/* Clouds */}
                <g fill="#ffffff" opacity="0.92">
                  <ellipse cx="136" cy="64" rx="34" ry="16" />
                  <ellipse cx="162" cy="58" rx="22" ry="16" />
                  <ellipse cx="116" cy="66" rx="20" ry="12" />
                </g>
                <g fill="#ffffff" opacity="0.88">
                  <ellipse cx="290" cy="120" rx="26" ry="12" />
                  <ellipse cx="310" cy="116" rx="18" ry="11" />
                </g>

                {/* Far mountains */}
                <polygon points="0,295 150,150 320,295" fill="#9bc2df" opacity="0.7" />
                <polygon points="240,310 475,30 620,310" fill="#6f87a8" />
                {/* Snow cap */}
                <polygon points="475,30 434,88 456,82 475,98 492,80 518,86" fill="#ffffff" />
                {/* Green ground */}
                <path d="M0 295 Q200 278 600 288 L600 340 L0 340 Z" fill="#5da66f" />
                <path d="M0 308 Q250 296 600 305 L600 340 L0 340 Z" fill="#4d8f5d" />

                {/* Winding trail */}
                <path
                  d="M72 300 Q175 270 245 222 T380 148 T475 44"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                <path
                  d="M72 300 Q175 270 245 222 T380 148 T475 44"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.6"
                />

                {/* Larger animated hiker character climbing along the trail based on overallPct */}
                {(() => {
                  const t = Math.max(0.08, Math.min(0.92, overallPct / 100));
                  const hx = Math.round(90 + t * 365);
                  const hy = Math.round(284 - t * 212);
                  return (
                    <g transform={`translate(${hx}, ${hy})`}>
                      <motion.g
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                        transform="scale(1.6)"
                      >
                        {/* Ground shadow */}
                        <ellipse cx="0" cy="2" rx="9" ry="2.8" fill="#0e1530" opacity="0.22" />
                        {/* Boots & legs */}
                        <line x1="-2.5" y1="-9" x2="-6" y2="0" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
                        <line x1="2.5" y1="-9" x2="6" y2="-1" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
                        <circle cx="-6" cy="0.5" r="1.8" fill="#78350f" />
                        <circle cx="6.2" cy="-0.5" r="1.8" fill="#78350f" />
                        {/* Backpack */}
                        <rect x="-10" y="-22" width="7" height="12" rx="2.5" fill="#e5486a" />
                        <rect x="-9" y="-20" width="5" height="3" rx="1" fill="#ff8fa6" />
                        {/* Torso + scarf */}
                        <rect x="-4.5" y="-23" width="9" height="14" rx="3.5" fill="#3451e8" />
                        <rect x="-4.5" y="-23" width="9" height="3" rx="1.2" fill="#ffc53d" />
                        {/* Head + cozy cap */}
                        <circle cx="0" cy="-28.5" r="5" fill="#f1c27d" />
                        <path d="M-5.2,-29.5 Q0,-35.5 5.2,-29.5 Z" fill="#1e293b" />
                        <circle cx="1.8" cy="-28.5" r="0.7" fill="#1e293b" />
                        {/* Trekking pole */}
                        <line x1="-6" y1="-15" x2="-13" y2="1" stroke="#475569" strokeWidth="1.4" strokeLinecap="round" />
                        {/* Waving pennant flag anchored firmly to hiker hand */}
                        <g transform="translate(5.5, -15)">
                          <line x1="0" y1="0" x2="4" y2="-20" stroke="#0e1530" strokeWidth="1.8" strokeLinecap="round" />
                          <motion.polygon
                            points="4,-20 20,-14.5 4,-9"
                            fill="#7c5cff"
                            animate={{ scaleX: [1, 0.82, 1] }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                            style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
                          />
                        </g>
                      </motion.g>
                    </g>
                  );
                })()}

                {/* 2027 peak flag anchored firmly to the snowy summit */}
                <g transform="translate(475, 36)">
                  <line x1="0" y1="0" x2="0" y2="-26" stroke="#0e1530" strokeWidth="2.5" strokeLinecap="round" />
                  <motion.polygon
                    points="0,-26 26,-18 0,-10"
                    fill="#ffc53d"
                    animate={{ scaleX: [1, 0.85, 1] }}
                    transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
                  />
                </g>
                <text x="442" y="24" fontSize="11" fontWeight="700" fill="#0e1530">
                  2027
                </text>

                {/* Little base house */}
                <rect x="44" y="280" width="28" height="22" fill="#ffffff" rx="2" />
                <polygon points="40,280 58,266 76,280" fill="#e5486a" />
                <rect x="54" y="290" width="8" height="12" fill="#3451e8" />

                {/* Dynamic goal flags with clean non-overlapping pills */}
                {goals.slice(0, 5).map((goal, idx) => {
                  const pos = FLAG_COORDS[idx] ?? FLAG_COORDS[FLAG_COORDS.length - 1];
                  const done = goal.steps.filter((s) => s.done).length;
                  const pct = goal.steps.length > 0 ? Math.round((done / goal.steps.length) * 100) : 0;
                  const color = CAT_COLORS[goal.category].bg;
                  const active = activeGoal?.id === goal.id;
                  const shortName =
                    goal.title.length <= 14 ? goal.title : `${goal.title.split(' ').slice(0, 2).join(' ')}`;
                  const pillW = Math.max(96, shortName.length * 6.4 + 42);
                  // Stagger left/right gently so flag pills never overlap the hiker or each other
                  const pillX = idx % 2 === 0 ? pos.x - pillW + 18 : pos.x - 16;
                  const pillY = idx === 1 ? pos.y - 68 : pos.y - 58;
                  return (
                    <g
                      key={goal.id}
                      onClick={() => setSelectedGoalId(goal.id)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={pos.x}
                        y1={pos.y}
                        x2={pos.x}
                        y2={pos.y - 34}
                        stroke="#0e1530"
                        strokeWidth={active ? 2.8 : 2}
                      />
                      <polygon
                        points={`${pos.x},${pos.y - 34} ${pos.x + 28},${pos.y - 26} ${pos.x},${pos.y - 18}`}
                        fill={color}
                      />
                      <circle cx={pos.x} cy={pos.y} r={active ? 7 : 5.5} fill="#ffffff" stroke={color} strokeWidth="3" />
                      <rect
                        x={pillX}
                        y={pillY}
                        width={pillW}
                        height="20"
                        rx="10"
                        fill="#ffffff"
                        opacity="0.97"
                      />
                      <text
                        x={pillX + pillW / 2}
                        y={pillY + 13.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#0e1530"
                      >
                        {pct}% · {shortName}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Right panel: Goals 2027 */}
            <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f6ec] text-[#0e9f6e]">
                    <Mountain className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-serif-display text-[24px] leading-none text-[var(--dl-ink)]">
                      Goals 2027
                    </h2>
                    <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">
                      {goals.length} goals · tap a flag or a name
                    </p>
                  </div>
                </div>

                {/* Goal pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {goals.map((g) => {
                    const active = activeGoal?.id === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGoalId(g.id)}
                        className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all ${
                          active
                            ? 'bg-[#0e1530] text-white dark:bg-[#4560f0]'
                            : 'border border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] hover:border-[#3451e8]/50'
                        }`}
                      >
                        {g.title.split(' ').slice(0, 2).join(' ')}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setAddingGoal((v) => !v)}
                    className="rounded-full border border-dashed border-[#cfd5e6] px-3 py-1 text-[11.5px] font-semibold text-[#3451e8] hover:bg-[#e8ecff]"
                  >
                    + New goal
                  </button>
                </div>

                {addingGoal && (
                  <form onSubmit={handleCreateGoal} className="mt-3 flex flex-col gap-2 rounded-xl bg-[var(--dl-surface-2)] p-3">
                    <input
                      type="text"
                      value={newGoalTitle}
                      onChange={(e) => setNewGoalTitle(e.target.value)}
                      placeholder="Goal title…"
                      className="h-9 rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8]"
                    />
                    <div className="flex gap-2">
                      <select
                        value={newGoalCategory}
                        onChange={(e) => setNewGoalCategory(e.target.value as MilestoneCategory)}
                        className="h-8 flex-1 rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2 text-xs"
                      >
                        {(Object.keys(CAT_COLORS) as MilestoneCategory[]).map((cat) => (
                          <option key={cat} value={cat}>
                            {CAT_COLORS[cat].label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="h-8 rounded-lg bg-[#3451e8] px-3 text-xs font-semibold text-white"
                      >
                        Add
                      </button>
                    </div>
                  </form>
                )}

                <AnimatePresence mode="wait">
                  {activeGoal && (() => {
                    const doneCount = activeGoal.steps.filter((s) => s.done).length;
                    const pct = activeGoal.steps.length
                      ? Math.round((doneCount / activeGoal.steps.length) * 100)
                      : 0;
                    const color = CAT_COLORS[activeGoal.category].bg;
                    return (
                      <motion.div
                        key={activeGoal.id}
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-5"
                      >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif-display text-[26px] leading-tight text-[var(--dl-ink)]">
                            {activeGoal.title}
                          </h3>
                          <p className="text-[12px] text-[var(--dl-ink-3)]">
                            {activeGoal.note || `Target · ${activeGoal.targetDate}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('milestones')}
                          className="shrink-0 rounded-full border border-[var(--dl-line)] px-2.5 py-1 text-[11px] font-semibold text-[var(--dl-ink-2)] hover:text-[#3451e8]"
                        >
                          Open ↗
                        </button>
                      </div>

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dl-surface-2)]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      </div>

                      <div className="mt-4 space-y-2">
                        {activeGoal.steps.map((step) => (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => onToggleMilestoneStep(activeGoal.id, step.id)}
                            className="flex w-full items-center gap-2.5 rounded-lg py-1 text-left transition-colors hover:bg-[var(--dl-surface-2)]"
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                step.done
                                  ? 'border-transparent text-white'
                                  : 'border-[#cfd5e6] bg-[var(--dl-surface)]'
                              }`}
                              style={step.done ? { backgroundColor: color } : undefined}
                            >
                              {step.done && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span
                              className={`text-[13px] ${
                                step.done ? 'text-[var(--dl-ink-3)] line-through' : 'text-[var(--dl-ink)]'
                              }`}
                            >
                              {step.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                    );
                  })()}
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Bottom 2-col row: At a glance + Milestones this year */}
          <div className="grid gap-5 lg:grid-cols-12">
            <section className="dl-card p-5 sm:p-6 lg:col-span-5">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e0f6ec] text-[#0e9f6e]">
                  <Target className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif-display text-[23px] leading-none text-[var(--dl-ink)]">
                    At a glance
                  </h2>
                  <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">
                    Every goal, one line each · tap to open
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[var(--dl-line)]">
                {goals.map((g) => {
                  const done = g.steps.filter((s) => s.done).length;
                  const pct = g.steps.length ? Math.round((done / g.steps.length) * 100) : 0;
                  const color = CAT_COLORS[g.category].bg;
                  const r = 18;
                  const circ = 2 * Math.PI * r;
                  const offset = circ - (pct / 100) * circ;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGoalId(g.id)}
                      className="flex w-full items-center gap-3.5 py-3 text-left transition-colors hover:opacity-85"
                    >
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                        <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44">
                          <circle cx="22" cy="22" r={r} fill="none" stroke="var(--dl-surface-2)" strokeWidth="4" />
                          <circle
                            cx="22"
                            cy="22"
                            r={r}
                            fill="none"
                            stroke={color}
                            strokeWidth="4"
                            strokeDasharray={circ}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="absolute text-[10px] font-bold tabular-nums text-[var(--dl-ink)]">
                          {pct}%
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold text-[var(--dl-ink)]">
                          {g.title}
                        </p>
                        <p className="text-[11.5px] text-[var(--dl-ink-3)]">
                          {done} of {g.steps.length} milestones
                        </p>
                      </div>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--dl-surface-2)]">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="dl-card p-5 sm:p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
                    <BarChart3 className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-serif-display text-[23px] leading-none text-[var(--dl-ink)]">
                      Milestones this year
                    </h2>
                    <p className="mt-1 text-[11.5px] text-[var(--dl-ink-3)]">
                      Bars: ticked each month · line: running total
                    </p>
                  </div>
                </div>
                <span className="font-serif-display text-[28px] leading-none text-[var(--dl-ink)]">
                  {totalMilestonesYear}
                  <span className="ml-1 font-sans text-xs text-[var(--dl-ink-3)]">steps</span>
                </span>
              </div>

              <div className="mt-4 h-[250px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 14, right: 8, left: -18, bottom: 2 }} barCategoryGap="16%">
                    <defs>
                      <linearGradient id="msBarPurple" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#9a7dff" />
                        <stop offset="100%" stopColor="#6543f0" />
                      </linearGradient>
                      <linearGradient id="msBarCoral" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff7390" />
                        <stop offset="100%" stopColor="#e5486a" />
                      </linearGradient>
                      <linearGradient id="msAreaBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3451e8" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#3451e8" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e4e7f1" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8a91ab', fontSize: 11, fontWeight: 600 }}
                    />
                    <YAxis
                      yAxisId="left"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#8a91ab', fontSize: 10.5 }}
                      allowDecimals={false}
                    />
                    <YAxis yAxisId="right" orientation="right" hide />
                    <Tooltip
                      cursor={{ fill: 'rgba(52, 81, 232, 0.06)', radius: 8 }}
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload as { month: string; steps: number; total: number; isCurr: boolean };
                        return (
                          <div className="rounded-xl border border-[#e4e7f1] bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md">
                            <p className="font-bold text-[#0e1530]">{row.month} {row.isCurr ? '· This month' : ''}</p>
                            <p className="mt-0.5 font-semibold text-[#7c5cff]">+{row.steps} milestones</p>
                            <p className="font-semibold text-[#3451e8]">{row.total} cumulative total</p>
                          </div>
                        );
                      }}
                    />
                    <Bar yAxisId="left" dataKey="steps" radius={[8, 8, 4, 4]} maxBarSize={26}>
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.month}
                          fill={entry.isCurr ? 'url(#msBarCoral)' : 'url(#msBarPurple)'}
                        />
                      ))}
                    </Bar>
                    <Area
                      yAxisId="right"
                      type="monotone"
                      dataKey="total"
                      stroke="none"
                      fill="url(#msAreaBlue)"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="total"
                      stroke="#3451e8"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#ffffff', stroke: '#3451e8', strokeWidth: 2 }}
                      activeDot={{ r: 5.5, fill: '#3451e8', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: TRIPS & EVENTS 3D FLIP POSTCARDS */}
      {subTab === 'trips' && (
        <section className="dl-card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e3f1ff] text-[#1d8fe1]">
                <Plane className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[25px] leading-none text-[var(--dl-ink)]">
                  Trips &amp; events
                </h2>
                <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">
                  Synced live with Trips &amp; Purchases · tap a postcard to pack
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(() => {
                const toBuyTotal = data.purchases
                  .filter((p) => !p.bought)
                  .reduce((sum, p) => sum + p.estimatedPriceInr, 0);
                return toBuyTotal > 0 ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('trips')}
                    className="rounded-full bg-[#ffe8ee] px-3 py-1.5 text-[11px] font-bold text-[#e5486a] transition hover:opacity-85 tabular-nums"
                  >
                    Shopping left: ₹{toBuyTotal.toLocaleString('en-IN')}
                  </button>
                ) : null;
              })()}
              <button
                type="button"
                onClick={() => onNavigate('trips')}
                className="inline-flex items-center gap-1 rounded-full bg-[#3451e8] px-3.5 py-1.5 text-[11.5px] font-bold text-white shadow-sm transition hover:bg-[#2238c2]"
              >
                Open Trips &amp; Purchases
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.trips.map((trip: Trip, idx) => {
              const flipped = Boolean(flippedTrips[trip.id]);
              const days = daysUntilIso(trip.startDate);
              const packed = trip.packing.filter((p) => p.packed).length;
              const pct = trip.packing.length
                ? Math.round((packed / trip.packing.length) * 100)
                : 0;
              const mon = new Date(`${trip.startDate}T12:00:00`)
                .toLocaleDateString('en-US', { month: 'short' })
                .toUpperCase();
              const datePretty = new Date(`${trip.startDate}T12:00:00`).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <div key={trip.id} className="pk-flip-scene h-[278px]">
                  <div className="pk-flip-inner h-full w-full" data-flipped={flipped}>
                    {/* Front: Illustrated Postcard */}
                    <button
                      type="button"
                      onClick={() =>
                        setFlippedTrips((prev) => ({ ...prev, [trip.id]: true }))
                      }
                      className="pk-flip-face absolute inset-0 overflow-hidden rounded-[22px] text-left shadow-md transition-transform hover:scale-[1.01]"
                    >
                      <PostcardArtwork variant={idx} />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1530]/60 via-transparent to-transparent" />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#0e1530] shadow-sm">
                        {trip.destination}
                      </span>
                      <span className="absolute right-3.5 top-3.5 flex flex-col items-center rounded-md border border-dashed border-[#3451e8]/50 bg-white/95 px-2 py-1 text-[10px] font-bold text-[#3451e8]">
                        <Plane className="h-3 w-3" />
                        {mon}
                      </span>
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                        <div>
                          <p className="font-serif-display text-[42px] leading-none">
                            {days}
                            <span className="ml-1 font-sans text-sm font-semibold opacity-90">
                              days
                            </span>
                          </p>
                          <p className="mt-1 text-[14px] font-bold">{trip.name}</p>
                        </div>
                        <span className="text-[11px] font-semibold opacity-90">{datePretty}</span>
                      </div>
                    </button>

                    {/* Back: Interactive Packing List — clicking ANYWHERE on the card flips back! */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        setFlippedTrips((prev) => ({ ...prev, [trip.id]: false }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setFlippedTrips((prev) => ({ ...prev, [trip.id]: false }));
                        }
                      }}
                      className="pk-flip-face pk-flip-back absolute inset-0 flex cursor-pointer flex-col rounded-[22px] border border-[var(--dl-line)] bg-[var(--dl-surface)] p-4 shadow-md transition-shadow hover:shadow-lg"
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-4 border-[#3451e8]/25 text-[11px] font-bold text-[#3451e8]">
                          {pct}%
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-serif-display truncate text-[20px] leading-none text-[var(--dl-ink)]">
                            {trip.name}
                          </h3>
                          <p className="mt-1 text-[11px] text-[var(--dl-ink-3)]">
                            {packed} of {trip.packing.length} ready · {days} days to go
                          </p>
                        </div>
                      </div>

                      <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
                        {trip.packing.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePacking(trip.id, item.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-1 py-0.5 text-left text-[12px] transition-colors hover:bg-[var(--dl-surface-2)]"
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                item.packed
                                  ? 'border-[#0e9f6e] bg-[#0e9f6e] text-white'
                                  : 'border-[#cfd5e6]'
                              }`}
                            >
                              {item.packed && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span
                              className={`truncate ${
                                item.packed
                                  ? 'text-[var(--dl-ink-3)] line-through'
                                  : 'text-[var(--dl-ink)]'
                              }`}
                            >
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>

                      {onAddPackingItem && (
                        <form
                          onClick={(e) => e.stopPropagation()}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const val = (tripPackText[trip.id] ?? '').trim();
                            if (!val) return;
                            onAddPackingItem(trip.id, val, 'essentials');
                            setTripPackText((prev) => ({ ...prev, [trip.id]: '' }));
                          }}
                          className="mt-2 flex gap-1.5"
                        >
                          <input
                            type="text"
                            placeholder="Add item..."
                            value={tripPackText[trip.id] ?? ''}
                            onChange={(e) =>
                              setTripPackText((prev) => ({ ...prev, [trip.id]: e.target.value }))
                            }
                            className="h-7 flex-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] px-2.5 text-[11px] outline-none focus:border-[#3451e8]"
                          />
                          <button
                            type="submit"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3451e8] text-white hover:bg-[#2238c2]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      )}

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setFlippedTrips((prev) => ({ ...prev, [trip.id]: false }))
                          }
                          className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#3451e8] hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Tap to flip back
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigate('trips');
                          }}
                          className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[var(--dl-ink-3)] hover:text-[#3451e8]"
                        >
                          Manage
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: THIS WEEK DRAGGABLE BOARD */}
      {subTab === 'week' && (
        <div className="space-y-4">
          <section className="dl-card p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8ecff] text-[#3451e8]">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif-display text-[25px] leading-none text-[var(--dl-ink)]">
                    This week
                  </h2>
                  <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">
                    {boardPlans.length} plans · drag a chip to another day
                  </p>
                </div>
              </div>

              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!planInput.trim()) return;
                  const palette = ['#0e9f6e', '#3451e8', '#e0559b', '#7c5cff', '#d48a00'];
                  setBoardPlans((prev) => [
                    ...prev,
                    {
                      id: crypto.randomUUID(),
                      title: planInput.trim(),
                      dayIdx: planDayIdx,
                      color: palette[prev.length % palette.length],
                    },
                  ]);
                  setPlanInput('');
                }}
              >
                <input
                  type="text"
                  value={planInput}
                  onChange={(e) => setPlanInput(e.target.value)}
                  placeholder="Add a plan…"
                  className="h-9 w-44 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 text-xs outline-none focus:border-[#3451e8]"
                />
                <select
                  value={planDayIdx}
                  onChange={(e) => setPlanDayIdx(Number(e.target.value))}
                  className="h-9 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2.5 text-xs font-semibold"
                >
                  {WEEK_DAYS.map((d, i) => (
                    <option key={d} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3451e8] text-white hover:bg-[#2238c2]"
                  aria-label="Add plan"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
              {WEEK_DAYS.map((day, idx) => {
                const isToday = idx === (new Date().getDay() + 6) % 7;
                const d = new Date();
                d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + idx);
                const dayPlans = boardPlans.filter((p) => p.dayIdx === idx);

                return (
                  <div
                    key={day}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (!dragPlanId) return;
                      setBoardPlans((prev) =>
                        prev.map((p) => (p.id === dragPlanId ? { ...p, dayIdx: idx } : p)),
                      );
                      setDragPlanId(null);
                    }}
                    className={`min-h-[170px] rounded-2xl border p-3 transition-colors ${
                      isToday
                        ? 'border-[#3451e8] bg-[#f4f6ff]/60 ring-1 ring-[#3451e8]/30 dark:bg-[#192244]/50'
                        : 'border-[var(--dl-line)] bg-[var(--dl-surface-2)]/70'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`text-[11px] font-semibold ${
                          isToday ? 'text-[#3451e8]' : 'text-[var(--dl-ink-3)]'
                        }`}
                      >
                        {day}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-bold ${
                          isToday ? 'bg-[#3451e8] text-white' : 'text-[var(--dl-ink)]'
                        }`}
                      >
                        {d.getDate()}
                      </span>
                    </div>

                    <div className="mb-2 h-1 overflow-hidden rounded-full bg-[var(--dl-line)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, dayPlans.length * 33)}%`,
                          backgroundColor: isToday ? '#3451e8' : '#0e9f6e',
                        }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      {dayPlans.map((p) => (
                        <div
                          key={p.id}
                          draggable
                          onDragStart={() => setDragPlanId(p.id)}
                          className="flex cursor-grab items-center gap-1.5 rounded-lg border border-[var(--dl-line)] bg-[var(--dl-surface)] px-2 py-1.5 text-[11px] font-semibold text-[var(--dl-ink)] shadow-sm active:cursor-grabbing"
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          <span className="truncate">{p.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] px-4 text-[12px] font-semibold text-[var(--dl-ink)] hover:border-[#3451e8] hover:text-[#3451e8]"
          >
            Open this week in Calendar
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* TAB 4: WEEKLY REVIEW */}
      {subTab === 'review' && (
        <section className="dl-card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeaff] text-[#7c5cff]">
                <ClipboardCheck className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-serif-display text-[25px] leading-none text-[var(--dl-ink)]">
                  Weekly reviews
                </h2>
                <p className="mt-1 text-[12px] text-[var(--dl-ink-3)]">
                  Takes about 3 minutes · reflect &amp; set next week&apos;s top three
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReviewOpen((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#3451e8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#2238c2]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Start review
            </button>
          </div>

          {reviewOpen && (
            <form
              onSubmit={handleSaveReview}
              className="mb-5 grid gap-3 rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-4 sm:grid-cols-2"
            >
              <label className="text-xs font-semibold text-[var(--dl-ink-2)]">
                One word for this week
                <input
                  type="text"
                  value={revWord}
                  onChange={(e) => setRevWord(e.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8]"
                />
              </label>
              <label className="text-xs font-semibold text-[var(--dl-ink-2)]">
                Next week&apos;s top three
                <input
                  type="text"
                  value={revTopThree}
                  onChange={(e) => setRevTopThree(e.target.value)}
                  placeholder="Ship project · Run 10k · Call family"
                  className="mt-1 h-9 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs outline-none focus:border-[#3451e8]"
                />
              </label>
              <label className="text-xs font-semibold text-[var(--dl-ink-2)] sm:col-span-2">
                Biggest win this week
                <textarea
                  rows={2}
                  value={revWins}
                  onChange={(e) => setRevWins(e.target.value)}
                  placeholder="What went well?"
                  className="mt-1 w-full rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] p-3 text-xs outline-none focus:border-[#3451e8]"
                />
              </label>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="h-9 rounded-full bg-[#3451e8] px-5 text-xs font-semibold text-white hover:bg-[#2238c2]"
                >
                  Save review
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface)] p-4 transition-shadow hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold text-[var(--dl-ink-3)]">
                    {rev.weekLabel}
                  </span>
                  <span className="rounded-full bg-[#e8ecff] px-2.5 py-0.5 text-[11px] font-semibold text-[#3451e8]">
                    {rev.word}
                  </span>
                </div>
                <div className="mb-3 grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-[var(--dl-surface-2)] py-2 text-center">
                    <p className="font-serif-display text-[20px] leading-none text-[var(--dl-ink)]">
                      {rev.tasks}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--dl-ink-3)]">Tasks</p>
                  </div>
                  <div className="rounded-xl bg-[var(--dl-surface-2)] py-2 text-center">
                    <p className="font-serif-display text-[20px] leading-none text-[var(--dl-ink)]">
                      {rev.focus}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--dl-ink-3)]">Focus</p>
                  </div>
                  <div className="rounded-xl bg-[var(--dl-surface-2)] py-2 text-center">
                    <p className="font-serif-display text-[20px] leading-none text-[var(--dl-ink)]">
                      {rev.habits}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--dl-ink-3)]">Habits</p>
                  </div>
                </div>
                <p className="text-[13px] font-medium text-[var(--dl-ink)]">&ldquo;{rev.wins}&rdquo;</p>
                <p className="mt-2 text-[11px] text-[var(--dl-ink-3)]">Three: {rev.topThree}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}
