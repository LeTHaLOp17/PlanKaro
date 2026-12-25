import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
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
  highlight: string;
  message: string;
  footer?: string;
}

const CARD_THEME: Record<
  ShareCardPayload['kind'],
  { gradA: string; gradB: string; gradC: string; badge: string; emoji: string }
> = {
  birthday: {
    gradA: '#ec4899',
    gradB: '#f97316',
    gradC: '#7c5cff',
    badge: 'HAPPY BIRTHDAY',
    emoji: '🎂',
  },
  split: {
    gradA: '#0e9f6e',
    gradB: '#0ea5e9',
    gradC: '#3451e8',
    badge: 'FRIENDLY SPLIT',
    emoji: '💸',
  },
  reminder: {
    gradA: '#3451e8',
    gradB: '#7c5cff',
    gradC: '#0ea5e9',
    badge: 'PLANKARO REMINDER',
    emoji: '🔔',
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

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, theme.gradA);
  grad.addColorStop(0.55, theme.gradB);
  grad.addColorStop(1, theme.gradC);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(900, 180, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(140, 920, 240, 0, Math.PI * 2);
  ctx.fill();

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

  const pad = 96;
  const cardW = size - pad * 2;
  const cardH = size - pad * 2;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, cardH, 64);
  ctx.fill();

  ctx.fillStyle = theme.gradA;
  ctx.beginPath();
  ctx.roundRect(pad + 64, pad + 64, 340, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(theme.badge, pad + 98, pad + 101);

  ctx.font = '128px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif';
  ctx.fillText(theme.emoji, size - pad - 200, pad + 170);

  ctx.fillStyle = theme.gradA;
  ctx.font = 'bold 88px Georgia, serif';
  ctx.fillText(payload.highlight, pad + 64, pad + 310);

  ctx.fillStyle = '#0e1530';
  ctx.font = 'bold 58px Georgia, serif';
  wrapText(ctx, payload.title, pad + 64, pad + 408, cardW - 128, 70);

  ctx.fillStyle = '#4a5272';
  ctx.font = '600 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.subtitle, pad + 64, pad + 518);

  ctx.fillStyle = '#e4e7f1';
  ctx.fillRect(pad + 64, pad + 566, cardW - 128, 3);

  ctx.fillStyle = '#1e293b';
  ctx.font = '500 36px system-ui, -apple-system, sans-serif';
  wrapText(ctx, payload.message, pad + 64, pad + 640, cardW - 128, 52);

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
  const [feedback, setFeedback] = useState('');
  const busyRef = useRef(false);

  if (!payload || typeof document === 'undefined') return null;
  const theme = CARD_THEME[payload.kind];
  const waText = `${theme.emoji} *${payload.title}* (${payload.highlight})\n${payload.message}\n\n— Sent via PlanKaro`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(waText)}`;

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3500);
  };

  const handleCopyImageAndOpenWA = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const blob = await renderShareCardBlob(payload);
      if (blob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        flash('Card copied! Press Ctrl+V inside WhatsApp to paste the image ✨');
      } else {
        await navigator.clipboard?.writeText(waText);
        flash('Message copied! Paste it into WhatsApp ✨');
      }
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch {
      flash('Could not copy image — use Download PNG below.');
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } finally {
      busyRef.current = false;
    }
  };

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
      flash('Saved PNG card! Drop it right into WhatsApp 🎉');
    } finally {
      busyRef.current = false;
    }
  };

  const handleNativeShare = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const blob = await renderShareCardBlob(payload);
      if (blob && navigator.share) {
        const file = new File([blob], `plankaro-${payload.kind}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: payload.title, text: waText, files: [file] });
          flash('Shared card successfully ✓');
          return;
        }
      }
      // Desktop fallback: copy image & open WhatsApp Web
      await handleCopyImageAndOpenWA();
    } catch {
      // user cancelled share sheet
    } finally {
      busyRef.current = false;
    }
  };

  // Render via createPortal directly into document.body so it ALWAYS centers
  // in the visible viewport screen (never trapped inside a transformed card!)
  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0e1530]/65 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 14 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-[440px] space-y-4 overflow-y-auto rounded-[28px] border border-[var(--dl-line)] bg-[var(--dl-surface)] p-5 shadow-2xl"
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
          <div
            className="relative overflow-hidden rounded-[24px] p-4 shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${theme.gradA} 0%, ${theme.gradB} 55%, ${theme.gradC} 100%)`,
            }}
          >
            <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-white/15" />
            <div className="rounded-[20px] bg-white/95 p-5 text-[#0e1530] shadow-inner">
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
                className="mt-3 font-serif-display text-[38px] leading-none tabular-nums"
                style={{ color: theme.gradA }}
              >
                {payload.highlight}
              </p>
              <h3 className="mt-2 font-serif-display text-[24px] leading-tight">{payload.title}</h3>
              <p className="mt-1 text-xs font-semibold text-[#4a5272]">{payload.subtitle}</p>
              <div className="my-3 h-px bg-[#e4e7f1]" />
              <p className="text-[13px] font-medium leading-relaxed text-[#1e293b]">
                {payload.message}
              </p>
              <p className="mt-3 text-[10.5px] font-bold text-[#8a91ab]">
                {payload.footer ?? 'Made with PlanKaro ✨'}
              </p>
            </div>
          </div>

          {feedback && (
            <div className="flex items-center gap-2 rounded-xl bg-[#e0f6ec] px-3 py-2 text-[11.5px] font-bold text-[#0e9f6e]">
              <Check className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Primary WhatsApp Image Copy + Open */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={handleCopyImageAndOpenWA}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-xs font-extrabold text-white shadow-md hover:bg-[#1fb85a]"
          >
            <Copy className="h-4 w-4" />
            Copy Card &amp; Open WhatsApp (Ctrl+V)
          </motion.button>

          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={handleDownload}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#3451e8] text-xs font-extrabold text-white shadow-sm hover:bg-[#2238c2]"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={handleNativeShare}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--dl-line)] bg-[var(--dl-surface-2)] text-xs font-bold text-[var(--dl-ink)] hover:bg-[var(--dl-line)]"
            >
              <Share2 className="h-4 w-4" />
              Share Sheet
            </motion.button>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-9 w-full items-center justify-center gap-1.5 text-[11.5px] font-bold text-[#0e9f6e] hover:underline"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Just send WhatsApp text
          </a>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
