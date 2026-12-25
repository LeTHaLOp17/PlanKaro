import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Cake,
  CalendarPlus,
  Flame,
  MessageCircle,
  PartyPopper,
  Plus,
  RotateCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import { ShareCardModal, type ShareCardPayload } from '../components/ShareCardModal';
import type { BirthdayEntry, TabKey } from '../types';

export interface IndianFestival {
  name: string;
  date: string; // YYYY-MM-DD
  kind: 'Festival' | 'National' | 'Holiday';
  emoji?: string;
  vibe?: string;
  gradient?: string;
  accent?: string;
}

export const INDIAN_FESTIVALS_2026_2027: IndianFestival[] = [
  {
    name: 'Christmas',
    date: '2026-12-25',
    kind: 'Holiday',
    emoji: '🎄',
    vibe: 'Cake, lights & cozy vibes!',
    gradient: 'from-[#fee2e2] via-[#fff7ed] to-[#dcfce7] dark:from-[#3d1b20] dark:via-[#261f1e] dark:to-[#133326]',
    accent: '#dc2626',
  },
  {
    name: 'New Year',
    date: '2027-01-01',
    kind: 'Holiday',
    emoji: '🎆',
    vibe: 'Countdown, sparkles & fresh goals!',
    gradient: 'from-[#e0e7ff] via-[#f5f3ff] to-[#fef3c7] dark:from-[#1e224b] dark:via-[#241b45] dark:to-[#382b18]',
    accent: '#4f46e5',
  },
  {
    name: 'Makar Sankranti / Pongal',
    date: '2027-01-15',
    kind: 'Festival',
    emoji: '🪁',
    vibe: 'Kites, til-gud & harvest feasts!',
    gradient: 'from-[#fef3c7] via-[#ffedd5] to-[#e0f2fe] dark:from-[#3b2e16] dark:via-[#3a2518] dark:to-[#132b42]',
    accent: '#d97706',
  },
  {
    name: 'Republic Day',
    date: '2027-01-26',
    kind: 'National',
    emoji: '🏵️',
    vibe: 'Parade morning & tricolor pride!',
    gradient: 'from-[#ffedd5] via-[#ffffff] to-[#dcfce7] dark:from-[#3a2618] dark:via-[#1b2239] dark:to-[#133326]',
    accent: '#ea580c',
  },
  {
    name: 'Maha Shivratri',
    date: '2027-03-06',
    kind: 'Festival',
    emoji: '🔱',
    vibe: 'Night prayers & peaceful chants.',
    gradient: 'from-[#ede9fe] via-[#e0e7ff] to-[#f1f5f9] dark:from-[#261b47] dark:via-[#1d2247] dark:to-[#1a2234]',
    accent: '#6d28d9',
  },
  {
    name: 'Eid ul-Fitr (approx.)',
    date: '2027-03-10',
    kind: 'Festival',
    emoji: '🌙',
    vibe: 'Sheer khurma, hugs & moonlit joy!',
    gradient: 'from-[#d1fae5] via-[#ecfdf5] to-[#fef3c7] dark:from-[#12382c] dark:via-[#143028] dark:to-[#382e18]',
    accent: '#059669',
  },
  {
    name: 'Holi',
    date: '2027-03-22',
    kind: 'Festival',
    emoji: '🎨',
    vibe: 'Gulal blasts, pichkaris & gujiya!',
    gradient: 'from-[#fce7f3] via-[#fef9c3] to-[#cffafe] dark:from-[#3d1c35] dark:via-[#362f18] dark:to-[#13323b]',
    accent: '#db2777',
  },
  {
    name: 'Gudi Padwa / Ugadi',
    date: '2027-04-07',
    kind: 'Festival',
    emoji: '🌼',
    vibe: 'Marigold garlands & sweet new beginnings!',
    gradient: 'from-[#fef3c7] via-[#fde68a]/50 to-[#dcfce7] dark:from-[#3b2f16] dark:via-[#332712] dark:to-[#133326]',
    accent: '#ca8a04',
  },
  {
    name: 'Ram Navami',
    date: '2027-04-15',
    kind: 'Festival',
    emoji: '🙏',
    vibe: 'Prasad, flowers & family gatherings.',
    gradient: 'from-[#ffedd5] via-[#fef3c7] to-[#fee2e2] dark:from-[#3b2416] dark:via-[#362c18] dark:to-[#3a1d21]',
    accent: '#c2410c',
  },
  {
    name: 'Eid ul-Adha (approx.)',
    date: '2027-05-17',
    kind: 'Festival',
    emoji: '✨',
    vibe: 'Feasts, sharing & warm family time.',
    gradient: 'from-[#dcfce7] via-[#e0f2fe] to-[#fef3c7] dark:from-[#12382c] dark:via-[#122b40] dark:to-[#382e18]',
    accent: '#0d9488',
  },
  {
    name: 'Independence Day',
    date: '2027-08-15',
    kind: 'National',
    emoji: '🪁',
    vibe: 'Flag hoisting & kite skies!',
    gradient: 'from-[#ffedd5] via-[#f8fafc] to-[#dcfce7] dark:from-[#3a2618] dark:via-[#1b2239] dark:to-[#133326]',
    accent: '#15803d',
  },
  {
    name: 'Raksha Bandhan',
    date: '2027-08-17',
    kind: 'Festival',
    emoji: '🧵',
    vibe: 'Rakhis, mithai & sibling banter!',
    gradient: 'from-[#fce7f3] via-[#ede9fe] to-[#fef3c7] dark:from-[#3a1c30] dark:via-[#261c45] dark:to-[#362c18]',
    accent: '#be185d',
  },
  {
    name: 'Janmashtami',
    date: '2027-08-25',
    kind: 'Festival',
    emoji: '🦚',
    vibe: 'Dahi handi cheers & flute melodies!',
    gradient: 'from-[#dbeafe] via-[#e0e7ff] to-[#fef3c7] dark:from-[#15284c] dark:via-[#1f224b] dark:to-[#382c18]',
    accent: '#2563eb',
  },
  {
    name: 'Ganesh Chaturthi',
    date: '2027-09-04',
    kind: 'Festival',
    emoji: '🐘',
    vibe: 'Modaks, dhol beats & Ganpati Bappa!',
    gradient: 'from-[#ffedd5] via-[#ffe4e6] to-[#fef3c7] dark:from-[#3d2316] dark:via-[#3a1c28] dark:to-[#382d18]',
    accent: '#ea580c',
  },
  {
    name: 'Sharad Navratri Begins',
    date: '2027-09-30',
    kind: 'Festival',
    emoji: '💃',
    vibe: '9 nights of garba, dandiya & energy!',
    gradient: 'from-[#fce7f3] via-[#ffe4e6] to-[#ede9fe] dark:from-[#3b1c32] dark:via-[#3a1c24] dark:to-[#271d47]',
    accent: '#e11d48',
  },
  {
    name: 'Gandhi Jayanti',
    date: '2027-10-02',
    kind: 'National',
    emoji: '🕊️',
    vibe: 'Peace, reflection & simple living.',
    gradient: 'from-[#f1f5f9] via-[#ffffff] to-[#e0f2fe] dark:from-[#1e2638] dark:via-[#182034] dark:to-[#122b42]',
    accent: '#475569',
  },
  {
    name: 'Dussehra',
    date: '2027-10-09',
    kind: 'Festival',
    emoji: '🏹',
    vibe: 'Victory bonfires & festive sweets!',
    gradient: 'from-[#fef3c7] via-[#ffedd5] to-[#fee2e2] dark:from-[#3b2f16] dark:via-[#3a2518] dark:to-[#3b1c20]',
    accent: '#b45309',
  },
  {
    name: 'Dhanteras',
    date: '2027-10-27',
    kind: 'Festival',
    emoji: '🪙',
    vibe: 'Shine bright — Diwali countdown starts!',
    gradient: 'from-[#fef9c3] via-[#fde68a]/60 to-[#ffedd5] dark:from-[#382f15] dark:via-[#382b14] dark:to-[#382218]',
    accent: '#a16207',
  },
  {
    name: 'Diwali',
    date: '2027-10-29',
    kind: 'Festival',
    emoji: '🪔',
    vibe: 'Diyas, rangoli, mithai & fireworks!',
    gradient: 'from-[#fef08a] via-[#fed7aa] to-[#fecdd3] dark:from-[#403216] dark:via-[#3d2518] dark:to-[#3d1c2b]',
    accent: '#c2410c',
  },
  {
    name: 'Bhai Dooj',
    date: '2027-10-31',
    kind: 'Festival',
    emoji: '🎁',
    vibe: 'Tilak, treats & sibling love!',
    gradient: 'from-[#ede9fe] via-[#fce7f3] to-[#fef3c7] dark:from-[#261b47] dark:via-[#3b1c32] dark:to-[#382c18]',
    accent: '#7c3aed',
  },
];

export function daysUntilMmDd(mmdd: string): number {
  const [m, d] = mmdd.split('-').map(Number);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), m - 1, d);
  if (next < today) next = new Date(now.getFullYear() + 1, m - 1, d);
  return Math.round((next.getTime() - today.getTime()) / 86_400_000);
}

function daysUntilIso(date: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${date}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function formatShortDate(dateIso: string): string {
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateIso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatMmDdPretty(mmdd: string): string {
  const [m, d] = mmdd.split('-').map(Number);
  const dt = new Date(2027, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/* ── Hand-crafted Default Character Portraits (SVG) ───────────────────────── */
type CharacterStyle = 'sis' | 'bro' | 'bestie' | 'elder' | 'kid' | 'squad';

const CHARACTER_PRESETS: {
  id: CharacterStyle;
  label: string;
  bg: string;
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
}[] = [
  { id: 'sis', label: 'Mum / Sis', bg: '#ffe4ec', skin: '#e8b48f', hair: '#2b1d16', shirt: '#e5486a', accent: '#ff9bb4' },
  { id: 'bro', label: 'Dad / Bro', bg: '#e3efff', skin: '#c68b62', hair: '#1c1a24', shirt: '#3451e8', accent: '#90b4ff' },
  { id: 'bestie', label: 'Bestie', bg: '#efeaff', skin: '#d9a07a', hair: '#3b2416', shirt: '#7c5cff', accent: '#c4b5fd' },
  { id: 'elder', label: 'Elder', bg: '#fef3c7', skin: '#efc6a8', hair: '#d4d8e2', shirt: '#d97706', accent: '#fde68a' },
  { id: 'kid', label: 'Kid', bg: '#dcfce7', skin: '#dfa880', hair: '#2d1e15', shirt: '#0e9f6e', accent: '#86efac' },
  { id: 'squad', label: 'Squad', bg: '#cffafe', skin: '#cf956c', hair: '#231f20', shirt: '#0ea5e9', accent: '#7dd3fc' },
];

function inferCharacterStyle(name: string, relation: string, idx: number): CharacterStyle {
  const txt = `${name} ${relation}`.toLowerCase();
  if (txt.includes('mum') || txt.includes('mom') || txt.includes('sis') || txt.includes('aunt') || txt.includes('wife') || txt.includes('girl')) return 'sis';
  if (txt.includes('dad') || txt.includes('bro') || txt.includes('papa') || txt.includes('uncle') || txt.includes('husband')) return 'bro';
  if (txt.includes('grand') || txt.includes('nani') || txt.includes('nana') || txt.includes('dadi') || txt.includes('dada')) return 'elder';
  if (txt.includes('kid') || txt.includes('baby') || txt.includes('niece') || txt.includes('nephew') || txt.includes('son') || txt.includes('daughter')) return 'kid';
  if (txt.includes('best') || txt.includes('friend')) return 'bestie';
  return CHARACTER_PRESETS[idx % CHARACTER_PRESETS.length].id;
}

function CharacterAvatar({
  styleId,
  size = 64,
  partyHat = false,
}: {
  styleId: CharacterStyle;
  size?: number;
  partyHat?: boolean;
}) {
  const p = CHARACTER_PRESETS.find((c) => c.id === styleId) ?? CHARACTER_PRESETS[0];
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0 overflow-visible drop-shadow-sm">
      <circle cx="40" cy="40" r="38" fill={p.bg} stroke="#ffffff" strokeWidth="3" />
      {/* Confetti dots */}
      <circle cx="16" cy="20" r="2.5" fill={p.shirt} opacity="0.55" />
      <circle cx="65" cy="18" r="2" fill={p.accent} opacity="0.85" />
      {/* Shoulders */}
      <path d="M16 72 Q40 50 64 72 Z" fill={p.shirt} />
      <path d="M32 58 Q40 66 48 58 L48 64 L32 64 Z" fill={p.accent} opacity="0.55" />
      {/* Neck */}
      <rect x="35" y="49" width="10" height="11" rx="4" fill={p.skin} />
      {/* Hair back */}
      {styleId === 'sis' && (
        <>
          <circle cx="40" cy="18" r="9" fill={p.hair} />
          <ellipse cx="40" cy="36" rx="18" ry="17" fill={p.hair} />
        </>
      )}
      {styleId === 'bestie' && <ellipse cx="40" cy="38" rx="19" ry="18" fill={p.hair} />}
      {/* Ears */}
      <circle cx="24" cy="38" r="4" fill={p.skin} />
      <circle cx="56" cy="38" r="4" fill={p.skin} />
      {/* Head */}
      <ellipse cx="40" cy="37" rx="15" ry="16" fill={p.skin} />
      {/* Hair front */}
      {styleId === 'bro' && (
        <path d="M25 34 Q27 18 41 19 Q55 20 55 34 Q48 25 40 27 Q31 25 25 34 Z" fill={p.hair} />
      )}
      {styleId === 'sis' && (
        <path d="M25 33 Q32 21 48 25 Q54 27 55 34 Q48 27 38 28 Q30 28 25 33 Z" fill={p.hair} />
      )}
      {styleId === 'bestie' && (
        <path d="M24 35 Q28 17 44 19 Q57 22 56 35 Q49 26 40 25 Q31 26 24 35 Z" fill={p.hair} />
      )}
      {styleId === 'elder' && (
        <path d="M25 33 Q28 19 40 20 Q52 19 55 33 Q47 26 40 26 Q33 26 25 33 Z" fill={p.hair} />
      )}
      {styleId === 'kid' && (
        <path d="M25 33 Q29 19 42 20 Q54 21 55 32 Q45 27 34 29 Z" fill={p.hair} />
      )}
      {styleId === 'squad' && (
        <>
          <path d="M25 34 Q28 19 40 19 Q52 19 55 34 Q46 25 35 28 Z" fill={p.hair} />
          {/* Cool sunglasses */}
          <rect x="29" y="33" width="10" height="6" rx="2.5" fill="#0e1530" />
          <rect x="41" y="33" width="10" height="6" rx="2.5" fill="#0e1530" />
          <line x1="39" y1="35" x2="41" y2="35" stroke="#0e1530" strokeWidth="1.8" />
        </>
      )}
      {/* Eyes (skip if wearing sunglasses) */}
      {styleId !== 'squad' && (
        <>
          <circle cx="34" cy="36" r="2.2" fill="#1e1b4b" />
          <circle cx="46" cy="36" r="2.2" fill="#1e1b4b" />
          <circle cx="34.8" cy="35.3" r="0.7" fill="#ffffff" />
          <circle cx="46.8" cy="35.3" r="0.7" fill="#ffffff" />
        </>
      )}
      {/* Glasses for elder */}
      {styleId === 'elder' && (
        <g fill="none" stroke="#64748b" strokeWidth="1.4">
          <circle cx="34" cy="36" r="5" />
          <circle cx="46" cy="36" r="5" />
          <line x1="39" y1="36" x2="41" y2="36" />
        </g>
      )}
      {/* Rosy cheeks */}
      <circle cx="29.5" cy="41.5" r="2.6" fill="#ff7390" opacity="0.35" />
      <circle cx="50.5" cy="41.5" r="2.6" fill="#ff7390" opacity="0.35" />
      {/* Big happy smile */}
      <path d="M35 43 Q40 48.5 45 43" fill="none" stroke="#7c2d12" strokeWidth="2.1" strokeLinecap="round" />
      {/* Optional Birthday Party Hat! */}
      {partyHat && (
        <g transform="translate(40, 20) rotate(-10)">
          <polygon points="-10,2 0,-20 10,2" fill="#e5486a" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="0" cy="-21" r="3.4" fill="#ffc53d" />
          <line x1="-6" y1="-4" x2="6" y2="-4" stroke="#ffc53d" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/* ── Live Multi-Color Confetti Cannon ─────────────────────────────────────── */
function PartyConfetti({ burstId }: { burstId: number }) {
  if (!burstId) return null;
  const pieces = Array.from({ length: 24 }, (_, i) => {
    const colors = ['#e5486a', '#3451e8', '#ffc53d', '#0e9f6e', '#7c5cff', '#0ea5e9', '#fb923c', '#ec4899'];
    const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.15;
    const dist = 70 + (i % 4) * 38;
    return {
      color: colors[i % colors.length],
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist - 40,
      rot: (i % 2 === 0 ? 1 : -1) * (160 + i * 18),
      round: i % 3 === 0,
    };
  });

  return (
    <div key={burstId} className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <div className="relative">
        {pieces.map((p, i) => (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
            animate={{ x: p.dx, y: p.dy, scale: 0.4, opacity: 0, rotate: p.rot }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute block ${p.round ? 'h-3 w-3 rounded-full' : 'h-2.5 w-4 rounded-[2px]'}`}
            style={{ background: p.color }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── 3D Flip Birthday Card ────────────────────────────────────────────────── */
function BirthdayFlipCard({
  entry,
  styleId,
  onCelebrate,
  onShareCard,
  onDelete,
  onOpenCalendar,
}: {
  entry: BirthdayEntry & { days: number };
  styleId: CharacterStyle;
  onCelebrate: (msg: string) => void;
  onShareCard: () => void;
  onDelete: () => void;
  onOpenCalendar?: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const isToday = entry.days === 0;
  const isSoon = entry.days <= 14;
  const preset = CHARACTER_PRESETS.find((c) => c.id === styleId) ?? CHARACTER_PRESETS[0];

  return (
    <div
      data-no-tilt
      className="group h-[206px] cursor-pointer [perspective:1200px]"
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 190, damping: 22 }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* FRONT */}
        <div
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--dl-line)] p-4 shadow-[0_14px_34px_-22px_rgba(14,21,48,0.4)] transition-shadow group-hover:shadow-[0_22px_46px_-20px_rgba(229,72,106,0.35)] [backface-visibility:hidden]"
          style={{
            background: `linear-gradient(135deg, var(--dl-surface) 0%, ${preset.bg}55 100%)`,
          }}
        >
          {/* Floating bunting line */}
          <div className="flex items-start justify-between gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide"
              style={{ background: preset.bg, color: preset.shirt }}
            >
              {entry.relation}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums ${
                isToday
                  ? 'animate-pulse bg-[#e5486a] text-white shadow-sm'
                  : isSoon
                    ? 'bg-[#ffe8ee] text-[#e5486a]'
                    : 'bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)]'
              }`}
            >
              {isToday ? '🎉 TODAY!' : `in ${entry.days}d`}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={{ rotate: [-4, 5, -3, 0], scale: 1.08 }}
              transition={{ duration: 0.45 }}
            >
              <CharacterAvatar styleId={styleId} size={74} partyHat={isSoon} />
            </motion.div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-serif-display text-[26px] leading-tight text-[var(--dl-ink)]">
                {entry.name}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold pk-text-muted">
                <Cake className="h-3.5 w-3.5 text-[#e5486a]" />
                {formatMmDdPretty(entry.date)}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-bold text-[#3451e8]">
                <RotateCw className="h-3 w-3 transition-transform duration-500 group-hover:rotate-180" />
                Tap to wish &amp; celebrate
              </p>
            </div>
          </div>

          {/* Countdown bar */}
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--dl-line)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(8, Math.round((1 - Math.min(365, entry.days) / 365) * 100))}%` }}
              transition={{ duration: 0.7 }}
              className="h-full rounded-full"
              style={{ background: preset.shirt }}
            />
          </div>
        </div>

        {/* BACK: Party Actions */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-[24px] border border-[var(--dl-line)] bg-gradient-to-br from-[#fff1f6] via-[var(--dl-surface)] to-[#e8ecff] p-4 shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)] dark:from-[#301a2a] dark:via-[#141a2e] dark:to-[#1a2244]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#e5486a]">
                Celebrate {entry.name}
              </p>
              <h3 className="font-serif-display text-[22px] leading-tight">
                {formatMmDdPretty(entry.date)} · {isToday ? 'Today!' : `${entry.days} days`}
              </h3>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              aria-label="Delete birthday"
              className="rounded-lg p-1.5 text-[var(--dl-ink-3)] hover:bg-[#ffe8ee] hover:text-[#e5486a]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
            <motion.button
              whileTap={{ scale: 0.93 }}
              type="button"
              onClick={() => onCelebrate(`Confetti for ${entry.name}! 🎉`)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e5486a] to-[#f97316] text-xs font-bold text-white shadow-sm"
            >
              <PartyPopper className="h-4 w-4" />
              Confetti!
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.93 }}
              type="button"
              onClick={onShareCard}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0e9f6e] text-xs font-bold text-white shadow-sm hover:bg-[#0b855c]"
            >
              <MessageCircle className="h-4 w-4" />
              Share Card
            </motion.button>
          </div>

          <div className="flex items-center justify-between pt-1">
            {onOpenCalendar ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCalendar();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3451e8] hover:underline"
              >
                See on Calendar
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span />
            )}
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold pk-text-muted">
              <RotateCw className="h-3 w-3" />
              Flip back
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Spotlight Card ───────────────────────────────────────────────────────── */
function Spotlight({
  children,
  className = '',
  glow = 'rgba(229, 72, 106, 0.14)',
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
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, ${glow}, transparent 68%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function FamilyPage({
  birthdays,
  onAddBirthday,
  onDeleteBirthday,
  onNavigate,
  onAddToCalendar,
}: {
  birthdays: BirthdayEntry[];
  onAddBirthday: (b: Omit<BirthdayEntry, 'id'>) => void;
  onDeleteBirthday: (id: string) => void;
  onNavigate?: (tab: TabKey) => void;
  onAddToCalendar?: (title: string, dateIso: string, notes: string) => void;
}) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Friend');
  const [dateInput, setDateInput] = useState('');
  const [pickedStyle, setPickedStyle] = useState<CharacterStyle>('bestie');
  const [savedAvatars, setSavedAvatars] = useState<Record<string, CharacterStyle>>(() => {
    try {
      const raw = localStorage.getItem('plankaro_family_avatars_v1');
      return raw ? (JSON.parse(raw) as Record<string, CharacterStyle>) : {};
    } catch {
      return {};
    }
  });
  const [festFilter, setFestFilter] = useState<'all' | 'Festival' | 'National' | 'Holiday'>('all');
  const [pinnedFests, setPinnedFests] = useState<Record<string, boolean>>({});
  const [confettiId, setConfettiId] = useState(0);
  const [toast, setToast] = useState('');
  const [sharePayload, setSharePayload] = useState<ShareCardPayload | null>(null);

  const fireParty = (message: string) => {
    setConfettiId((k) => k + 1);
    setToast(message);
    window.setTimeout(() => setToast(''), 3800);
  };

  const sortedBirthdays = useMemo(
    () =>
      [...birthdays]
        .map((b) => ({ ...b, days: daysUntilMmDd(b.date) }))
        .sort((a, b) => a.days - b.days),
    [birthdays],
  );

  const upcomingFestivals = useMemo(
    () =>
      INDIAN_FESTIVALS_2026_2027.map((f) => ({ ...f, days: daysUntilIso(f.date) }))
        .filter((f) => f.days >= 0)
        .filter((f) => festFilter === 'all' || f.kind === festFilter)
        .sort((a, b) => a.days - b.days),
    [festFilter],
  );

  const nextBday = sortedBirthdays[0];
  const nextFest = INDIAN_FESTIVALS_2026_2027.map((f) => ({ ...f, days: daysUntilIso(f.date) }))
    .filter((f) => f.days >= 0)
    .sort((a, b) => a.days - b.days)[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dateInput) return;
    const mmdd = dateInput.slice(5, 10);
    const trimmed = name.trim();
    onAddBirthday({ name: trimmed, relation: relation.trim() || 'Family', date: mmdd });
    const nextMap = { ...savedAvatars, [`${trimmed.toLowerCase()}-${mmdd}`]: pickedStyle };
    setSavedAvatars(nextMap);
    try {
      localStorage.setItem('plankaro_family_avatars_v1', JSON.stringify(nextMap));
    } catch {
      // ignore
    }
    fireParty(`Added ${trimmed}'s birthday to Family & Calendar! 🎂`);
    setName('');
    setDateInput('');
  };

  const handlePinFestival = (f: IndianFestival) => {
    if (onAddToCalendar) {
      onAddToCalendar(`${f.emoji ?? '🎉'} ${f.name}`, f.date, f.vibe ?? f.kind);
    }
    setPinnedFests((p) => ({ ...p, [f.name]: true }));
    fireParty(`${f.emoji ?? '🎉'} ${f.name} pinned to Calendar!`);
  };

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <ShareCardModal payload={sharePayload} onClose={() => setSharePayload(null)} />
      <PartyConfetti burstId={confettiId} />

      <PageHeroBanner
        theme="events"
        tall
        eyebrow="Family & Festivals"
        title="Birthdays & Celebrations"
        subtitle="Flip birthday postcards, throw confetti, wish on WhatsApp, and sync every celebration straight to your Calendar!"
        milestones={[
          {
            label: 'Next birthday',
            value: nextBday ? `${nextBday.name} · ${nextBday.days}d` : '—',
            pct: nextBday ? Math.max(10, 100 - Math.min(90, nextBday.days)) : 0,
          },
          {
            label: 'Next festival',
            value: nextFest ? `${nextFest.emoji ?? '🎉'} ${nextFest.name.split(' ')[0]} · ${nextFest.days}d` : '—',
            pct: nextFest ? Math.max(10, 100 - Math.min(90, nextFest.days)) : 0,
          },
          { label: 'Saved squad', value: `${birthdays.length}`, pct: Math.min(100, birthdays.length * 16) },
        ]}
        action={
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => fireParty('BOOM! Festive vibes unlocked! 🎉🪔')}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[#9a3412] shadow-lg transition hover:scale-105"
          >
            <PartyPopper className="h-4 w-4 text-[#e5486a]" />
            Party Mode!
          </motion.button>
        }
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fecdd3] bg-gradient-to-r from-[#fff1f2] via-[#fef9c3] to-[#e0f2fe] px-4 py-3 text-xs font-extrabold text-[#9a3412] shadow-md"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#e5486a]" />
              {toast}
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#3451e8] shadow-sm hover:bg-[#e8ecff]"
              >
                Open Calendar
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Birthday — with live Character Portrait Picker! */}
      <Spotlight
        glow="rgba(251, 146, 60, 0.16)"
        className="dl-card rounded-[26px] bg-gradient-to-br from-[#fff7ed] via-[var(--dl-surface)] to-[#fdf2f8] p-5 dark:from-[#332018] dark:via-[#141a2e] dark:to-[#2e1728]"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CharacterAvatar styleId={pickedStyle} size={52} partyHat />
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Add a birthday</h2>
                <p className="mt-1 text-[11.5px] pk-text-muted">
                  Pick a fun character avatar — automatically appears on your <strong>Calendar</strong> every year!
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CHARACTER_PRESETS.map((c) => {
                const active = pickedStyle === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPickedStyle(c.id)}
                    className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[10.5px] font-bold transition ${
                      active
                        ? 'scale-105 border-[#e5486a] bg-[#ffe8ee] text-[#e5486a] shadow-sm'
                        : 'border-[var(--dl-line)] bg-[var(--dl-surface)] text-[var(--dl-ink-2)] hover:border-[#cfd5e6]'
                    }`}
                  >
                    <CharacterAvatar styleId={c.id} size={20} />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Name (e.g. Rohan)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 text-xs font-semibold outline-none focus:border-[#e5486a] focus:ring-2 focus:ring-[#e5486a]/20"
            />
            <input
              type="text"
              placeholder="Relation (Friend, Sister…)"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3.5 text-xs font-semibold outline-none focus:border-[#e5486a] focus:ring-2 focus:ring-[#e5486a]/20"
            />
            <input
              type="date"
              required
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="h-10 rounded-xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-3 text-xs font-semibold outline-none focus:border-[#e5486a] focus:ring-2 focus:ring-[#e5486a]/20"
            />
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#e5486a] to-[#f97316] text-xs font-extrabold text-white shadow-md hover:opacity-95"
            >
              <Plus className="h-4 w-4" />
              Add &amp; Sync Calendar
            </motion.button>
          </div>
        </form>
      </Spotlight>

      {/* 3D Flip Birthdays Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffe8ee] text-[#e5486a]">
              <Cake className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif-display text-[26px] leading-none">Family &amp; Friends</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe8ee] px-2.5 py-1 text-[10.5px] font-bold text-[#e5486a]">
              <RotateCw className="h-3 w-3" />
              Click any card to flip
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="inline-flex items-center gap-1 rounded-full bg-[#e8ecff] px-3 py-1 text-[10.5px] font-bold text-[#3451e8] hover:bg-[#dbe2ff]"
              >
                Synced to Calendar
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedBirthdays.map((b, idx) => {
            const avatarKey = `${b.name.toLowerCase()}-${b.date}`;
            const styleId = savedAvatars[avatarKey] ?? inferCharacterStyle(b.name, b.relation, idx);
            return (
              <BirthdayFlipCard
                key={b.id}
                entry={b}
                styleId={styleId}
                onCelebrate={fireParty}
                onShareCard={() =>
                  setSharePayload({
                    kind: 'birthday',
                    title: `Happy Birthday, ${b.name}!`,
                    subtitle: `${b.relation} · ${formatMmDdPretty(b.date)}`,
                    highlight: formatMmDdPretty(b.date),
                    message: `Wishing you the happiest year ahead packed with laughs, adventures, and good vibes!`,
                  })
                }
                onDelete={() => onDeleteBirthday(b.id)}
                onOpenCalendar={onNavigate ? () => onNavigate('calendar') : undefined}
              />
            );
          })}
        </div>
      </section>

      {/* CRAZY FUN INDIAN FESTIVALS 2026-2027 */}
      <Spotlight
        glow="rgba(245, 158, 11, 0.16)"
        className="dl-card rounded-[28px] bg-gradient-to-br from-[#fffbeb] via-[var(--dl-surface)] to-[#fff1f2] p-5 sm:p-6 dark:from-[#2e2414] dark:via-[#141a2e] dark:to-[#2e1726]"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.span
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#e5486a] text-xl shadow-md"
              >
                🪔
              </motion.span>
              <div>
                <h2 className="font-serif-display text-[28px] leading-none">
                  Indian Festivals 2026–2027
                </h2>
                <p className="mt-1 text-xs pk-text-muted">
                  Every festival is already on your <strong>Calendar</strong> — hit <strong>Celebrate</strong> for confetti or pin a reminder!
                </p>
              </div>
            </div>

            {/* Spring Filter Tabs */}
            <div className="flex flex-wrap gap-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-1">
              {(['all', 'Festival', 'National', 'Holiday'] as const).map((k) => {
                const active = festFilter === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFestFilter(k)}
                    className={`relative rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                      active ? 'text-white' : 'text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="festivalFilterPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#f59e0b] to-[#e5486a] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{k === 'all' ? 'All' : k}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {upcomingFestivals.map((f, idx) => {
                const isPinned = pinnedFests[f.name];
                const isSoon = f.days <= 30;
                return (
                  <motion.div
                    layout
                    key={f.name}
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    whileHover={{ y: -4, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24, delay: Math.min(idx * 0.02, 0.2) }}
                    className={`group flex flex-col justify-between gap-3 rounded-[22px] border border-[var(--dl-line)] bg-gradient-to-br ${
                      f.gradient ?? 'from-[#fff7ed] to-[#fef3c7]'
                    } p-4 shadow-sm hover:shadow-lg`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <motion.span
                        whileHover={{ rotate: [0, -14, 14, 0], scale: 1.25 }}
                        transition={{ duration: 0.45 }}
                        className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85 text-[26px] shadow-sm dark:bg-white/10"
                      >
                        {f.emoji ?? '🎉'}
                      </motion.span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums shadow-sm ${
                          isSoon
                            ? 'bg-[#e5486a] text-white'
                            : 'bg-white/90 text-[#0e1530] dark:bg-white/15 dark:text-white'
                        }`}
                      >
                        {f.days === 0 ? 'TODAY!' : isSoon ? <><Flame className="h-3 w-3" /> {f.days}d</> : `${f.days}d`}
                      </span>
                    </div>

                    <div>
                      <span
                        className="text-[10px] font-extrabold uppercase tracking-wider"
                        style={{ color: f.accent ?? '#d97706' }}
                      >
                        {f.kind} · {formatShortDate(f.date)}
                      </span>
                      <h3 className="mt-0.5 font-serif-display text-[23px] leading-tight text-[var(--dl-ink)]">
                        {f.name}
                      </h3>
                      <p className="mt-1 text-[11.5px] font-medium pk-text-muted">
                        {f.vibe ?? 'Celebrate with family & friends!'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={() => fireParty(`${f.emoji ?? '🎉'} Happy ${f.name}! ${f.vibe ?? ''}`)}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-full bg-white/90 px-3 text-[11px] font-extrabold text-[#0e1530] shadow-sm transition hover:bg-white dark:bg-white/15 dark:text-white"
                      >
                        <PartyPopper className="h-3.5 w-3.5" style={{ color: f.accent ?? '#e5486a' }} />
                        Celebrate
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={() => handlePinFestival(f)}
                        className={`inline-flex h-8 items-center justify-center gap-1 rounded-full px-3 text-[11px] font-extrabold text-white shadow-sm transition ${
                          isPinned ? 'bg-[#0e9f6e]' : 'hover:opacity-95'
                        }`}
                        style={!isPinned ? { background: f.accent ?? '#3451e8' } : undefined}
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        {isPinned ? 'Pinned ✓' : 'Pin'}
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </Spotlight>
    </div>
  );
}
