import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import type { PlannerItem } from '../../types';

const C = 150;
const R = 112;
const SW = 15;

const angle = (m: number) => (m / 1440) * 360 + 90;
const pt = (m: number, r: number) => {
  const a = (angle(m) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const arc = (a: number, b: number, r: number) => {
  const [x0, y0] = pt(a, r);
  const [x1, y1] = pt(b, r);
  const large = b - a > 720 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
};
const ARC_COLORS = ['#0e9f6e', '#4f6bff', '#7c5cff', '#e5486a', '#f5a700', '#1d8fe1'];

export default function DayDial({
  items,
  minutes,
  focusRunning,
  focusMin,
  onToggleFocus,
  size = 276,
}: {
  items: PlannerItem[];
  minutes: number;
  focusRunning: boolean;
  focusMin: number;
  onToggleFocus: () => void;
  size?: number;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const blocks = items.slice(0, 6).map((item, idx) => {
    const d = new Date(item.dueAt);
    const start = d.getHours() * 60 + d.getMinutes();
    const end = Math.min(1435, start + 75);
    return { id: item.id, title: item.title, start, end, color: ARC_COLORS[idx % ARC_COLORS.length] };
  });

  const shown = blocks.find((b) => b.id === hover) ?? null;
  const [nx, ny] = pt(minutes, R - SW / 2 - 10);
  const [dx, dy] = pt(minutes, R);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-[6%] rounded-full border border-white/30 bg-white/12 shadow-[0_30px_80px_-30px_rgba(10,16,48,0.7)] backdrop-blur-xl" />
      <svg viewBox="0 0 300 300" className="relative h-full w-full overflow-visible">
        <path d={arc(22 * 60, 30 * 60, R)} stroke="rgba(10,16,48,0.28)" strokeWidth={SW} fill="none" />
        <path d={arc(6 * 60, 22 * 60, R)} stroke="rgba(255,255,255,0.18)" strokeWidth={SW} fill="none" />

        {Array.from({ length: 24 }, (_, h) => {
          const [x0, y0] = pt(h * 60, R + SW / 2 + 4);
          const [x1, y1] = pt(h * 60, R + SW / 2 + (h % 6 === 0 ? 11 : 7));
          return (
            <line
              key={h}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke="#fff"
              strokeOpacity={h % 6 === 0 ? 0.9 : 0.4}
              strokeWidth={h % 6 === 0 ? 2 : 1.2}
              strokeLinecap="round"
            />
          );
        })}
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = pt(h * 60, R + SW / 2 + 22);
          return (
            <text
              key={h}
              x={x}
              y={y + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#fff"
              fillOpacity="0.88"
            >
              {String(h).padStart(2, '0')}
            </text>
          );
        })}

        {blocks.map((b, i) => {
          const on = hover === b.id;
          return (
            <g
              key={b.id}
              onMouseEnter={() => setHover(b.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover(on ? null : b.id)}
              style={{ cursor: 'pointer' }}
            >
              <path d={arc(b.start, b.end, R)} stroke="transparent" strokeWidth={SW + 14} fill="none" />
              <motion.path
                d={arc(b.start + 3, b.end - 3, R)}
                stroke={b.color}
                strokeWidth={on ? SW + 6 : SW}
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </g>
          );
        })}

        <line
          x1={C}
          y1={C}
          x2={nx}
          y2={ny}
          stroke="#fff"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeDasharray="2 4"
          strokeLinecap="round"
        />
        <circle cx={dx} cy={dy} r="6.5" fill="#fff" stroke="#e5486a" strokeWidth="3" />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <button
          type="button"
          onClick={onToggleFocus}
          className="pointer-events-auto flex h-[58%] w-[58%] flex-col items-center justify-center rounded-full bg-white/95 px-3 text-center text-[#0e1530] shadow-xl transition-transform hover:scale-[1.03]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={shown?.id ?? 'focus'}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col items-center"
            >
              <span
                className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.14em]"
                style={{ color: shown?.color ?? '#e5486a' }}
              >
                {shown ? 'Preview' : focusRunning ? 'Focusing' : 'Now'}
              </span>
              <span className="mt-0.5 line-clamp-1 max-w-[115px] text-[11.5px] font-semibold">
                {shown ? shown.title : 'Deep focus'}
              </span>
              <span
                className="font-serif-display mt-0.5 leading-none tabular-nums"
                style={{ fontSize: size < 240 ? 24 : 30 }}
              >
                {shown
                  ? `${String(Math.floor(shown.start / 60)).padStart(2, '0')}:${String(shown.start % 60).padStart(2, '0')}`
                  : `${focusMin}m`}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#3451e8] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                {focusRunning ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                {focusRunning ? 'Pause' : 'Start'}
              </span>
            </motion.div>
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
}
