import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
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

function getUserDisplayName(): string {
  try {
    const raw = localStorage.getItem('plankaro_data_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as { auth?: { displayName?: string; name?: string } };
      const picked = parsed.auth?.displayName?.trim() || parsed.auth?.name?.trim();
      if (picked) return picked;
    }
  } catch {
    // ignore
  }
  return '';
}

function getFooterText(payload: ShareCardPayload): string {
  if (payload.footer) return payload.footer;
  const userName = getUserDisplayName();
  if (payload.kind === 'birthday') return userName ? `Sent with love from ${userName} 🎂` : 'Sent with love 🎂';
  if (payload.kind === 'split') return userName ? `From ${userName} ✨` : 'Friendly reminder ✨';
  return userName ? `Reminder from ${userName}` : 'Friendly reminder';
}

const CARD_THEME: Record<
  ShareCardPayload['kind'],
  { bgA: string; bgB: string; bgC: string; accent: string; chipBg: string; label: string; emoji: string }
> = {
  birthday: {
    bgA: '#4c1d95',
    bgB: '#db2777',
    bgC: '#f97316',
    accent: '#fde047',
    chipBg: '#ffe4ec',
    label: 'BIRTHDAY WISH',
    emoji: '🎂',
  },
  split: {
    bgA: '#0f172a',
    bgB: '#065f46',
    bgC: '#0284c7',
    accent: '#34d399',
    chipBg: '#d1fae5',
    label: 'SPLIT RECEIPT',
    emoji: '🧾',
  },
  reminder: {
    bgA: '#1e1b4b',
    bgB: '#3451e8',
    bgC: '#0ea5e9',
    accent: '#7dd3fc',
    chipBg: '#e0f2fe',
    label: 'PLANKARO ALERT',
    emoji: '🔔',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign = 'left',
): number {
  ctx.textAlign = align;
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
  return cy;
}

async function renderShareCardBlob(payload: ShareCardPayload): Promise<Blob | null> {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const t = CARD_THEME[payload.kind];

  // Rich full-bleed background
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, t.bgA);
  grad.addColorStop(0.55, t.bgB);
  grad.addColorStop(1, t.bgC);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (payload.kind === 'birthday') {
    // Festive twinkling stars & confetti ribbons
    const colors = ['#fde047', '#ffffff', '#fbcfe8', '#fdba74', '#a5f3fc'];
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.65;
      const x = ((i * 173 + 60) % 980) + 50;
      const y = ((i * 251 + 40) % 980) + 50;
      ctx.beginPath();
      if (i % 3 === 0) {
        ctx.arc(x, y, 5 + (i % 4) * 2.5, 0, Math.PI * 2);
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((i * 0.7) % Math.PI);
        ctx.fillRect(-10, -4, 20, 8);
        ctx.restore();
        continue;
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Centered festive white card
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath();
    ctx.roundRect(110, 120, 860, 840, 56);
    ctx.fill();

    // Accent top bar
    const barGrad = ctx.createLinearGradient(110, 120, 970, 120);
    barGrad.addColorStop(0, '#ec4899');
    barGrad.addColorStop(1, '#f97316');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(110, 120, 860, 26, [56, 56, 0, 0]);
    ctx.fill();

    // Date stamp pill
    ctx.fillStyle = '#ffe4ec';
    ctx.beginPath();
    ctx.roundRect(390, 200, 300, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#db2777';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🎉  ${payload.highlight.toUpperCase()}`, 540, 234);

    // Big Cake Emoji
    ctx.font = '140px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif';
    ctx.fillText('🎂', 540, 415);

    // Title (Happy Birthday Name!)
    ctx.fillStyle = '#0e1530';
    ctx.font = 'bold 64px Georgia, serif';
    const nextY = wrapCanvasText(ctx, payload.title, 540, 515, 720, 74, 'center');

    // Subtitle
    ctx.fillStyle = '#db2777';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(payload.subtitle, 540, nextY + 56);

    // Wish message
    ctx.fillStyle = '#334155';
    ctx.font = '500 34px system-ui, sans-serif';
    wrapCanvasText(ctx, payload.message, 540, nextY + 132, 680, 48, 'center');

    // Footer
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(getFooterText(payload), 540, 900);
  } else if (payload.kind === 'split') {
    // Sleek Modern Fintech Split Receipt Card
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(920, 140, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(140, 940, 260, 0, Math.PI * 2);
    ctx.fill();

    // Receipt sheet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(130, 120, 820, 840, 48);
    ctx.fill();

    // Top receipt dark band
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(130, 120, 820, 210, [48, 48, 0, 0]);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('FRIENDLY SPLIT RECEIPT', 195, 198);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(payload.title, 195, 272);

    ctx.textAlign = 'right';
    ctx.font = '86px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif';
    ctx.fillText('🧾', 890, 262);

    // Big Amount Due
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('YOUR SHARE', 540, 418);

    ctx.fillStyle = '#0e9f6e';
    ctx.font = 'bold 118px Georgia, serif';
    ctx.fillText(payload.highlight, 540, 542);

    // Dashed tear-off divider with side notches
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(175, 610);
    ctx.lineTo(905, 610);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#0b5d49';
    ctx.beginPath();
    ctx.arc(130, 610, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(950, 610, 28, 0, Math.PI * 2);
    ctx.fill();

    // What it was for
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 38px system-ui, sans-serif';
    wrapCanvasText(ctx, payload.subtitle, 540, 692, 680, 48, 'center');

    ctx.fillStyle = '#475569';
    ctx.font = '500 30px system-ui, sans-serif';
    ctx.fillText('No rush — send whenever you get a chance 😊', 540, 774);

    // Soft footer bar
    ctx.fillStyle = '#ecfdf5';
    ctx.beginPath();
    ctx.roundRect(220, 830, 640, 72, 36);
    ctx.fill();
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(getFooterText(payload), 540, 876);
  } else {
    // Sleek Reminder Ticket
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath();
    ctx.roundRect(120, 170, 840, 740, 52);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.roundRect(350, 240, 380, 54, 27);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`🔔  ${payload.subtitle.toUpperCase()}`, 540, 276);

    ctx.fillStyle = '#3451e8';
    ctx.font = 'bold 112px Georgia, serif';
    ctx.fillText(payload.highlight, 540, 430);

    ctx.fillStyle = '#0e1530';
    ctx.font = 'bold 54px Georgia, serif';
    const nextY = wrapCanvasText(ctx, payload.title, 540, 540, 700, 66, 'center');

    ctx.fillStyle = '#475569';
    ctx.font = '500 32px system-ui, sans-serif';
    wrapCanvasText(ctx, payload.message, 540, nextY + 72, 660, 44, 'center');

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(getFooterText(payload), 540, 852);
  }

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
  const t = CARD_THEME[payload.kind];

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 4000);
  };

  // Copies ONLY the clean PNG image (no text jammed into WhatsApp input!)
  const handleCopyCardOnly = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const blob = await renderShareCardBlob(payload);
      if (blob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        flash('Card image copied! Open any WhatsApp chat and press Ctrl+V ✨');
      } else {
        flash('Your browser blocked image copy — tap Download PNG below.');
      }
    } catch {
      flash('Could not copy image — tap Download PNG below.');
    } finally {
      busyRef.current = false;
    }
  };

  const handleCopyAndOpenWhatsAppWeb = async () => {
    await handleCopyCardOnly();
    window.open('https://web.whatsapp.com/', '_blank', 'noopener,noreferrer');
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
          await navigator.share({ files: [file] });
          flash('Card shared ✓');
          return;
        }
      }
      await handleCopyCardOnly();
    } catch {
      // user cancelled
    } finally {
      busyRef.current = false;
    }
  };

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
          initial={{ opacity: 0, scale: 0.9, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-[430px] space-y-4 overflow-y-auto rounded-[28px] border border-[var(--dl-line)] bg-[var(--dl-surface)] p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
              <Sparkles className="h-4 w-4 text-[#ec4899]" />
              {payload.kind === 'birthday'
                ? 'Birthday Card'
                : payload.kind === 'split'
                  ? 'Split Receipt Card'
                  : 'Reminder Card'}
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

          {/* Exact Matching Card Preview */}
          <div
            className="overflow-hidden rounded-[24px] p-4 shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${t.bgA} 0%, ${t.bgB} 55%, ${t.bgC} 100%)`,
            }}
          >
            {payload.kind === 'birthday' && (
              <div className="overflow-hidden rounded-[20px] bg-white/95 text-center text-[#0e1530] shadow-inner">
                <div className="h-2.5 bg-gradient-to-r from-[#ec4899] to-[#f97316]" />
                <div className="px-5 py-6">
                  <span className="inline-block rounded-full bg-[#ffe4ec] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#db2777]">
                    🎉 {payload.highlight.toUpperCase()}
                  </span>
                  <p className="mt-3 text-5xl leading-none">🎂</p>
                  <h3 className="mt-3 font-serif-display text-[28px] leading-tight">
                    {payload.title}
                  </h3>
                  <p className="mt-1 text-xs font-bold text-[#db2777]">{payload.subtitle}</p>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#334155]">
                    {payload.message}
                  </p>
                  <p className="mt-4 text-[10.5px] font-bold text-[#94a3b8]">
                    {getFooterText(payload)}
                  </p>
                </div>
              </div>
            )}

            {payload.kind === 'split' && (
              <div className="overflow-hidden rounded-[20px] bg-white text-[#0e1530] shadow-inner">
                <div className="flex items-center justify-between bg-[#0f172a] px-5 py-4 text-white">
                  <div>
                    <p className="text-[9.5px] font-extrabold tracking-widest text-[#34d399]">
                      FRIENDLY SPLIT RECEIPT
                    </p>
                    <h3 className="mt-0.5 font-serif-display text-[24px] leading-tight">
                      {payload.title}
                    </h3>
                  </div>
                  <span className="text-3xl">🧾</span>
                </div>
                <div className="px-5 py-5 text-center">
                  <p className="text-[10px] font-extrabold tracking-widest text-[#64748b]">
                    YOUR SHARE
                  </p>
                  <p className="mt-1 font-serif-display text-[48px] leading-none text-[#0e9f6e] tabular-nums">
                    {payload.highlight}
                  </p>
                  <div className="my-4 border-t-2 border-dashed border-[#cbd5e1]" />
                  <p className="text-sm font-bold text-[#0f172a]">{payload.subtitle}</p>
                  <p className="mt-1 text-xs text-[#475569]">
                    No rush — send whenever you get a chance 😊
                  </p>
                  <div className="mt-4 rounded-full bg-[#ecfdf5] px-4 py-1.5 text-[10.5px] font-extrabold text-[#047857]">
                    {getFooterText(payload)}
                  </div>
                </div>
              </div>
            )}

            {payload.kind === 'reminder' && (
              <div className="rounded-[20px] bg-white/95 px-5 py-6 text-center text-[#0e1530] shadow-inner">
                <span className="inline-block rounded-full bg-[#e0f2fe] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#0284c7]">
                  🔔 {payload.subtitle.toUpperCase()}
                </span>
                <p className="mt-3 font-serif-display text-[44px] leading-none text-[#3451e8] tabular-nums">
                  {payload.highlight}
                </p>
                <h3 className="mt-2 font-serif-display text-[24px] leading-tight">
                  {payload.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">{payload.message}</p>
                <p className="mt-4 text-[10.5px] font-bold text-[#94a3b8]">
                  {getFooterText(payload)}
                </p>
              </div>
            )}
          </div>

          {feedback && (
            <div className="flex items-center gap-2 rounded-xl bg-[#e0f6ec] px-3 py-2 text-[11.5px] font-bold text-[#0e9f6e]">
              <Check className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}

          {/* Copy Image ONLY (no pre-filled text!) */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={handleCopyAndOpenWhatsAppWeb}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-xs font-extrabold text-white shadow-md hover:bg-[#1fb85a]"
          >
            <Copy className="h-4 w-4" />
            Copy Card Image &amp; Open WhatsApp
            <ExternalLink className="h-3.5 w-3.5" />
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
              Share Image
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
