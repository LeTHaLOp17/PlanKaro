import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Download,
  MessageCircle,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';

export interface ShareCardPayload {
  kind: 'birthday' | 'split' | 'reminder';
  title: string;
  subtitle: string;
  highlight: string; // e.g. "₹667" or "14 Jan"
  message: string;
  footer?: string;
}

const CARD_THEME: Record<
  ShareCardPayload['kind'],
  { gradA: string; gradB: string; gradC: string; badge: string; emoji: string; accent: string }
> = {
  birthday: {
    gradA: '#ec4899',
    gradB: '#f97316',
    gradC: '#7c5cff',
    badge: 'HAPPY BIRTHDAY',
    emoji: '🎂',
    accent: '#fde047',
  },
  split: {
    gradA: '#0e9f6e',
    gradB: '#0ea5e9',
    gradC: '#3451e8',
    badge: 'FRIENDLY SPLIT',
    emoji: '💸',
    accent: '#a7f3d0',
  },
  reminder: {
    gradA: '#3451e8',
    gradB: '#7c5cff',
    gradC: '#0ea5e9',
    badge: 'PLANKARO REMINDER',
    emoji: '🔔',
    accent: '#bfdbfe',
  },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, cy);
      line = words[n] + ' ';
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, cy);
}

async function renderShareCardBlob(payload: ShareCardPayload): Promise<Blob | null> {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const theme = CARD_THEME[payload.kind];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, theme.gradA);
  grad.addColorStop(0.55, theme.gradB);
  grad.addColorStop(1, theme.gradC);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Decorative bokeh circles
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(900, 180, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(140, 920, 240, 0, Math.PI * 2);
  ctx.fill();

  // Confetti dots
  const dotColors = ['#fde047', '#ffffff', '#fbcfe8', '#bae6fd', '#a7f3d0'];
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = dotColors[i % dotColors.length];
    ctx.globalAlpha = 0.55;
    const dx = ((i * 197) % 940) + 70;
    const dy = ((i * 263) % 920) + 80;
    ctx.beginPath();
    ctx.arc(dx, dy, 6 + (i % 4) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Inner glass card
  const pad = 96;
  const cardW = size - pad * 2;
  const cardH = size - pad * 2;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, cardH, 64);
  ctx.fill();

  // Top badge pill
  ctx.fillStyle = theme.gradA;
  ctx.beginPath();
  ctx.roundRect(pad + 64, pad + 64, 340, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(theme.badge, pad + 98, pad + 101);

  // Big emoji
  ctx.font = '128px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif';
  ctx.fillText(theme.emoji, size - pad - 200, pad + 170);

  // Highlight value (e.g. amount or date)
  ctx.fillStyle = theme.gradA;
  ctx.font = 'bold 88px Georgia, serif';
  ctx.fillText(payload.highlight, pad + 64, pad + 310);

  // Main Title
  ctx.fillStyle = '#0e1530';
  ctx.font = 'bold 58px Georgia, serif';
  wrapText(ctx, payload.title, pad + 64, pad + 408, cardW - 128, 70);

  // Subtitle
  ctx.fillStyle = '#4a5272';
  ctx.font = '600 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.subtitle, pad + 64, pad + 518);

  // Divider
  ctx.fillStyle = '#e4e7f1';
  ctx.fillRect(pad + 64, pad + 566, cardW - 128, 3);

  // Message body
  ctx.fillStyle = '#1e293b';
  ctx.font = '500 36px system-ui, -apple-system, sans-serif';
  wrapText(ctx, payload.message, pad + 64, pad + 640, cardW - 128, 52);

  // Footer
  ctx.fillStyle = '#8a91ab';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.footer ?? 'Made with PlanKaro ✨', pad + 64, size - pad - 56);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1));
}

export function ShareCardModal({
  payload,
  onClose,
}: {
  payload: ShareCardPayload | null;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<'idle' | 'saved' | 'shared'>('idle');
  const busyRef = useRef(false);

  if (!payload) return null;
  const theme = CARD_THEME[payload.kind];

  const handleDownload = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const blob = await renderShareCardBlob(payload);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `plankaro-${payload.kind}-card.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus('saved');
      window.setTimeout(() => setStatus('idle'), 2600);
    } finally {
      busyRef.current = false;
    }
  };

  const handleNativeShare = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const blob = await renderShareCardBlob(payload);
      const text = `${payload.title} — ${payload.highlight}\n${payload.message}`;
      if (blob && navigator.share) {
        const file = new File([blob], `plankaro-${payload.kind}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: payload.title, text, files: [file] });
          setStatus('shared');
          window.setTimeout(() => setStatus('idle'), 2600);
          return;
        }
      }
      // Fallback: open WhatsApp text
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    } catch {
      // user cancelled native share
    } finally {
      busyRef.current = false;
    }
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(
    `${theme.emoji} ${payload.title} (${payload.highlight})\n${payload.message}\n\n— Sent via PlanKaro`,
  )}`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0e1530]/60 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 14 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md space-y-4 rounded-[30px] border border-[var(--dl-line)] bg-[var(--dl-surface)] p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
              <Sparkles className="h-4 w-4 text-[#ec4899]" />
              Shareable Card
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close share card"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] hover:bg-[var(--dl-line)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Live 3D Glossy Preview */}
          <motion.div
            whileHover={{ scale: 1.015, rotate: -0.6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="relative overflow-hidden rounded-[26px] p-5 shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${theme.gradA} 0%, ${theme.gradB} 55%, ${theme.gradC} 100%)`,
            }}
          >
            <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-white/15" />
            <div className="rounded-[22px] bg-white/95 p-5 text-[#0e1530] shadow-inner">
              <div className="flex items-start justify-between gap-2">
                <span
                  className="rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white"
                  style={{ background: theme.gradA }}
                >
                  {theme.badge}
                </span>
                <span className="text-4xl leading-none">{theme.emoji}</span>
              </div>

              <p
                className="mt-4 font-serif-display text-[42px] leading-none tabular-nums"
                style={{ color: theme.gradA }}
              >
                {payload.highlight}
              </p>
              <h3 className="mt-2 font-serif-display text-[26px] leading-tight">{payload.title}</h3>
              <p className="mt-1 text-xs font-semibold text-[#4a5272]">{payload.subtitle}</p>
              <div className="my-3 h-px bg-[#e4e7f1]" />
              <p className="text-sm font-medium leading-relaxed text-[#1e293b]">
                {payload.message}
              </p>
              <p className="mt-4 text-[10.5px] font-bold text-[#8a91ab]">
                {payload.footer ?? 'Made with PlanKaro ✨'}
              </p>
            </div>
          </motion.div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={handleNativeShare}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#0e9f6e] to-[#059669] text-xs font-extrabold text-white shadow-md hover:opacity-95"
            >
              <Share2 className="h-4 w-4" />
              {status === 'shared' ? 'Shared ✓' : 'Share Card'}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={handleDownload}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#3451e8] text-xs font-extrabold text-white shadow-md hover:bg-[#2238c2]"
            >
              {status === 'saved' ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
              {status === 'saved' ? 'Saved PNG!' : 'Download PNG'}
            </motion.button>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] text-xs font-bold text-[#0e9f6e] hover:bg-[#e0f6ec]"
          >
            <MessageCircle className="h-4 w-4" />
            Send WhatsApp text directly
          </a>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
