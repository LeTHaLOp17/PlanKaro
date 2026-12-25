import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  CalendarPlus,
  Clapperboard,
  ExternalLink,
  Film,
  Link2,
  Mic,
  NotebookPen,
  Play,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PageHeroBanner } from '../components/PageHeroBanner';
import type { CaptureItem } from '../types';

interface InboxPageProps {
  captures: CaptureItem[];
  onAddCapture: (text: string, url?: string) => void;
  onScheduleCapture: (cap: CaptureItem) => void;
  onDiscardCapture: (id: string) => void;
}

const SOURCE_STYLE: Record<
  CaptureItem['source'],
  { label: string; emoji: string; gradient: string; accent: string; soft: string; Icon: typeof Film }
> = {
  reel: {
    label: 'Reel',
    emoji: '🎬',
    gradient: 'linear-gradient(135deg, #f97316 0%, #ec4899 52%, #7c5cff 100%)',
    accent: '#db2777',
    soft: '#fce7f3',
    Icon: Film,
  },
  telegram: {
    label: 'Telegram',
    emoji: '🤖',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #3451e8 100%)',
    accent: '#0284c7',
    soft: '#e0f2fe',
    Icon: Bot,
  },
  voice: {
    label: 'Voice',
    emoji: '🎙️',
    gradient: 'linear-gradient(135deg, #10b981 0%, #0d9488 100%)',
    accent: '#059669',
    soft: '#d1fae5',
    Icon: Mic,
  },
  manual: {
    label: 'Idea',
    emoji: '💡',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)',
    accent: '#7c3aed',
    soft: '#ede9fe',
    Icon: NotebookPen,
  },
};

/* ── Sparkle Celebration Burst ───────────────────────────────────────────── */
function SaveBurst({ burstKey }: { burstKey: number }) {
  if (!burstKey) return null;
  const colors = ['#ec4899', '#7c5cff', '#f97316', '#0ea5e9', '#ffc53d', '#0e9f6e'];
  return (
    <div key={burstKey} className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center">
      <div className="relative">
        {Array.from({ length: 16 }, (_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const dist = 54 + (i % 3) * 28;
          return (
            <motion.span
              key={i}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{
                x: Math.cos(angle) * dist,
                y: Math.sin(angle) * dist - 14,
                scale: 0,
                opacity: 0,
                rotate: 160,
              }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute block h-2.5 w-2.5 rounded-full"
              style={{ background: colors[i % colors.length] }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ── Spotlight Card ──────────────────────────────────────────────────────── */
function SpotlightCard({
  children,
  className = '',
  glow = 'rgba(236, 72, 153, 0.14)',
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

/* ── 3D Flip Reel / Capture Card ─────────────────────────────────────────── */
function ReelFlipCard({
  cap,
  onSchedule,
  onDiscard,
}: {
  cap: CaptureItem;
  onSchedule: () => void;
  onDiscard: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const meta = SOURCE_STYLE[cap.source] ?? SOURCE_STYLE.manual;
  const Icon = meta.Icon;

  return (
    <div
      data-no-tilt
      className="group h-[250px] cursor-pointer [perspective:1250px]"
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 190, damping: 22 }}
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {/* ── FRONT: Vibrant Creator Card ── */}
        <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border border-[var(--dl-line)] bg-[var(--dl-surface)] shadow-[0_18px_38px_-24px_rgba(14,21,48,0.45)] transition-shadow group-hover:shadow-[0_24px_50px_-20px_rgba(236,72,153,0.34)] [backface-visibility:hidden]">
          {/* Animated gradient poster strip */}
          <div
            className="relative flex h-[106px] shrink-0 items-center justify-between overflow-hidden px-4 text-white"
            style={{ background: meta.gradient }}
          >
            {/* Floating translucent bokeh circles */}
            <motion.span
              animate={{ x: [0, 12, 0], y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -top-6 -right-4 h-24 w-24 rounded-full bg-white/20"
            />
            <motion.span
              animate={{ x: [0, -8, 0], y: [0, 6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -bottom-8 left-16 h-20 w-20 rounded-full bg-white/15"
            />

            <div className="relative z-10 flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/22 px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider backdrop-blur-sm">
                <Icon className="h-3 w-3" />
                {meta.label}
              </span>
              {cap.url && (
                <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                  🔗 Link
                </span>
              )}
            </div>

            <motion.div
              whileHover={{ scale: 1.15, rotate: 6 }}
              className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/25 backdrop-blur-md shadow-md"
            >
              {cap.source === 'reel' ? (
                <Play className="h-5 w-5 fill-white text-white ml-0.5" />
              ) : (
                <span className="text-xl">{meta.emoji}</span>
              )}
            </motion.div>

            {/* Bottom hint */}
            <span className="absolute right-3.5 bottom-2 z-10 inline-flex items-center gap-1 text-[10px] font-bold text-white/85">
              <RotateCw className="h-2.5 w-2.5 transition-transform duration-500 group-hover:rotate-180" />
              Tap for actions
            </span>
          </div>

          {/* Content body */}
          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              <p className="line-clamp-2 text-[15px] font-bold leading-snug text-[var(--dl-ink)]">
                {cap.text}
              </p>
              {cap.note && (
                <p className="mt-1 line-clamp-2 text-xs pk-text-muted">{cap.note}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              {cap.url ? (
                <a
                  href={cap.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[11.5px] font-bold hover:underline"
                  style={{ color: meta.accent }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open link
                </a>
              ) : (
                <span className="text-[11px] font-semibold pk-text-muted">Saved idea</span>
              )}

              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSchedule();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#0e1530] px-3 text-[11px] font-bold text-white shadow-sm hover:bg-[#3451e8] dark:bg-white dark:text-[#0e1530]"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                Schedule
              </motion.button>
            </div>
          </div>
        </div>

        {/* ── BACK: Creator Action Deck ── */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-[26px] border border-[var(--dl-line)] p-5 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{
            background: `linear-gradient(145deg, var(--dl-surface) 0%, ${meta.soft} 100%)`,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                style={{ backgroundColor: '#ffffff', color: meta.accent }}
              >
                {meta.emoji} {meta.label} Actions
              </span>
              <p className="mt-2 line-clamp-3 text-sm font-bold text-[var(--dl-ink)]">
                {cap.text}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDiscard();
              }}
              aria-label="Discard capture"
              className="rounded-lg p-1.5 text-[var(--dl-ink-3)] hover:bg-[#ffe8ee] hover:text-[#e5486a]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={onSchedule}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-extrabold text-white shadow-md hover:opacity-95"
              style={{ background: meta.gradient }}
            >
              <CalendarPlus className="h-4 w-4" />
              Kab karna hai? Schedule it
            </motion.button>

            {cap.url && (
              <a
                href={cap.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] text-xs font-bold text-[var(--dl-ink)] hover:bg-[var(--dl-surface-2)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Watch / Open link
              </a>
            )}
          </div>

          <span className="inline-flex items-center justify-center gap-1 text-[10.5px] font-bold pk-text-muted">
            <RotateCw className="h-3 w-3" />
            Tap to flip back
          </span>
        </div>
      </motion.div>
    </div>
  );
}

export function InboxPage({
  captures,
  onAddCapture,
  onScheduleCapture,
  onDiscardCapture,
}: InboxPageProps) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'reel' | 'note'>('all');
  const [burstKey, setBurstKey] = useState(0);

  const inbox = useMemo(() => captures.filter((c) => c.status === 'inbox'), [captures]);
  const reelCount = inbox.filter((c) => c.source === 'reel').length;
  const noteCount = inbox.length - reelCount;

  const isReelUrl = /instagram\.com|reel|youtu\.be|youtube\.com\/shorts|tiktok/i.test(url);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inbox.filter((c) => {
      if (filter === 'reel' && c.source !== 'reel') return false;
      if (filter === 'note' && c.source === 'reel') return false;
      if (!q) return true;
      return (
        c.text.toLowerCase().includes(q) ||
        (c.note?.toLowerCase().includes(q) ?? false) ||
        c.source.toLowerCase().includes(q)
      );
    });
  }, [inbox, filter, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddCapture(text.trim(), url.trim() || undefined);
    setBurstKey((k) => k + 1);
    setText('');
    setUrl('');
  };

  return (
    <div className="animate-page-in space-y-6 pb-10">
      <SaveBurst burstKey={burstKey} />

      <PageHeroBanner
        theme="inbox"
        tall
        eyebrow="Creator Vault & Capture"
        title="Reels & Ideas Inbox"
        subtitle="Drop Instagram Reels, Telegram forwards, and raw sparks — flip any card to watch or schedule it straight into your day!"
        milestones={[
          { label: 'In inbox', value: `${inbox.length}`, pct: Math.min(100, inbox.length * 25) },
          { label: 'Reels saved', value: `${reelCount}`, pct: Math.min(100, reelCount * 35) },
          { label: 'Notes & Bot', value: `${noteCount}`, pct: Math.min(100, noteCount * 35) },
        ]}
      />

      {/* Alive Spotlight Drop Zone */}
      <SpotlightCard
        glow="rgba(236, 72, 153, 0.16)"
        className="dl-card rounded-[26px] bg-gradient-to-br from-[#fdf2f8] via-[var(--dl-surface)] to-[#eef2ff] p-5 sm:p-6 dark:from-[#2c162b] dark:via-[#141a2e] dark:to-[#1a2244]"
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <motion.span
                animate={{ rotate: [0, -8, 6, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f97316] via-[#ec4899] to-[#7c5cff] text-white shadow-md"
              >
                <Clapperboard className="h-5 w-5" />
              </motion.span>
              <div>
                <h2 className="font-serif-display text-[24px] leading-none">Save a Reel or spark</h2>
                <p className="mt-0.5 text-[11.5px] pk-text-muted">
                  Forward Instagram Reels straight to your Telegram bot or drop them below.
                </p>
              </div>
            </div>
            {isReelUrl && (
              <motion.span
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-full bg-[#fce7f3] px-3 py-1 text-[11px] font-extrabold text-[#db2777]"
              >
                🎬 Video Reel detected!
              </motion.span>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="text"
              placeholder="Idea, Reel takeaway, or 'Isme kya karna hai?'"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="h-11 rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface)] px-4 text-xs font-medium outline-none focus:border-[#ec4899] focus:ring-2 focus:ring-[#ec4899]/20 md:col-span-2"
            />
            <div className="relative">
              <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--dl-ink-3)]" />
              <input
                type="url"
                placeholder="Paste Reel / URL..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="h-11 w-full rounded-2xl border border-[var(--dl-line)] bg-[var(--dl-surface)] pr-3 pl-9 text-xs font-medium outline-none focus:border-[#7c5cff] focus:ring-2 focus:ring-[#7c5cff]/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold pk-text-muted">
              ✨ Tip: Click any saved card to flip it into action mode
            </span>
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ec4899] via-[#7c5cff] to-[#3451e8] px-6 text-xs font-extrabold text-white shadow-md hover:opacity-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Save to Inbox
            </motion.button>
          </div>
        </form>
      </SpotlightCard>

      {/* Spring Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] p-1">
          {([
            ['all', `All (${inbox.length})`],
            ['reel', `🎬 Reels (${reelCount})`],
            ['note', `Notes & Bot (${noteCount})`],
          ] as const).map(([key, label]) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`relative rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition-colors ${
                  active ? 'text-white' : 'text-[var(--dl-ink-2)] hover:text-[var(--dl-ink)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="reelInboxFilter"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#ec4899] to-[#7c5cff] shadow-sm"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[200px] max-w-xs flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--dl-ink-3)]" />
          <input
            type="text"
            placeholder="Search saved reels & ideas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 w-full rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface)] pr-3 pl-9 text-xs outline-none focus:border-[#7c5cff]"
          />
        </div>
      </div>

      {/* Cards Grid or Fun Empty State */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="dl-card flex flex-col items-center rounded-[26px] p-12 text-center"
        >
          <motion.span
            animate={{ y: [0, -8, 0], rotate: [-4, 4, -4] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#fce7f3] to-[#ede9fe] text-3xl shadow-inner"
          >
            🎬
          </motion.span>
          <p className="mt-4 font-serif-display text-[26px] leading-none">Inbox zero!</p>
          <p className="mt-1.5 max-w-xs text-xs pk-text-muted">
            Your brain is clear. Drop a Reel URL or creative spark above whenever inspiration hits.
          </p>
        </motion.div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((cap) => (
              <motion.div
                layout
                key={cap.id}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <ReelFlipCard
                  cap={cap}
                  onSchedule={() => onScheduleCapture(cap)}
                  onDiscard={() => onDiscardCapture(cap.id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
