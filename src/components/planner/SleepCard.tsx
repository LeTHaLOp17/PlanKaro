import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';

interface SleepCardProps {
  bed: number; // minutes from midnight (0..1439)
  wake: number;
  onChange: (next: { bed: number; wake: number }) => void;
}

const ARC_START = 20 * 60; // 20:00 on left
const ARC_SPAN = 14 * 60; // 20:00 -> 10:00 (14 hours)
const CX = 150;
const CY = 138;
const R = 104;

function toArcMinutes(clockMin: number): number {
  const m = ((clockMin % 1440) + 1440) % 1440;
  // Map 20:00..23:59 -> 0..239, 00:00..10:00 -> 240..840
  if (m >= ARC_START) return m - ARC_START;
  if (m <= 10 * 60) return m + 240;
  // Clamp outside range cleanly to nearest end
  return m < 15 * 60 ? ARC_SPAN : 0;
}

function fromArcMinutes(arcMin: number): number {
  const clamped = Math.max(0, Math.min(ARC_SPAN, Math.round(arcMin / 15) * 15));
  return (ARC_START + clamped) % 1440;
}

function polarForArc(arcMin: number, radius = R) {
  const frac = Math.max(0, Math.min(1, arcMin / ARC_SPAN));
  // Angle goes from PI (left, 20:00) clockwise over top (PI/2, 03:00) to 0 (right, 10:00)
  const angle = Math.PI * (1 - frac);
  return {
    x: CX + radius * Math.cos(angle),
    y: CY - radius * Math.sin(angle),
    angle,
  };
}

function fmtMinutes(total: number): string {
  const m = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function SleepCard({ bed, wake, onChange }: SleepCardProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<'bed' | 'wake' | null>(null);
  const [hoveredNight, setHoveredNight] = useState<number | null>(null);

  const bedArc = toArcMinutes(bed);
  const wakeArc = toArcMinutes(wake);
  const pBed = polarForArc(bedArc);
  const pWake = polarForArc(wakeArc);
  const sleepMinutes = ((wake - bed) + 1440) % 1440;
  const sleepHrs = sleepMinutes / 60;
  const sleepLabel = `${Math.floor(sleepMinutes / 60)}h ${sleepMinutes % 60}m`;
  const sleepGood = sleepHrs >= 7 && sleepHrs <= 9;

  const sleepArcPath = `M ${pBed.x} ${pBed.y} A ${R} ${R} 0 0 1 ${pWake.x} ${pWake.y}`;

  const updateFromPointer = (clientX: number, clientY: number, which: 'bed' | 'wake') => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 300;
    const y = ((clientY - rect.top) / rect.height) * 165;
    let angle = Math.atan2(CY - y, x - CX); // 0 on right, PI on left
    if (angle < 0) angle = x < CX ? Math.PI : 0;
    const frac = Math.max(0, Math.min(1, 1 - angle / Math.PI));
    const nextArc = Math.round((frac * ARC_SPAN) / 15) * 15;

    if (which === 'bed') {
      const clampedBed = Math.min(nextArc, wakeArc - 120);
      onChange({ bed: fromArcMinutes(clampedBed), wake });
    } else {
      const clampedWake = Math.max(nextArc, bedArc + 120);
      onChange({ bed, wake: fromArcMinutes(clampedWake) });
    }
  };

  const nights = [
    { night: 'Sat', hrs: 6.8 },
    { night: 'Sun', hrs: 7.4 },
    { night: 'Mon', hrs: 8.1 },
    { night: 'Tue', hrs: 6.1 },
    { night: 'Wed', hrs: 7.6 },
    { night: 'Thu', hrs: 6.9 },
    { night: 'Tonight', hrs: Number(sleepHrs.toFixed(1)) },
  ];
  const avgSleep = (nights.reduce((s, d) => s + d.hrs, 0) / nights.length).toFixed(1);
  const goodNights = nights.filter((d) => d.hrs >= 7).length;

  // Constellation coordinates spanning end-to-end across 420x154 canvas
  const chartPoints = nights.map((n, i) => ({
    ...n,
    x: 24 + i * 62,
    y: Math.round(126 - ((Math.max(5, Math.min(9.5, n.hrs)) - 5) / 4.5) * 90),
  }));
  const targetY = Math.round(126 - ((7.5 - 5) / 4.5) * 90);

  return (
    <section className="dl-card flex flex-col justify-between gap-4 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#efeaff] text-[#7c5cff]">
          <Moon className="h-[18px] w-[18px]" />
        </span>
        <div>
          <h2 className="font-serif-display text-[25px] leading-none text-[var(--dl-ink)]">Sleep</h2>
          <p className="mt-1 text-[12.5px] text-[var(--dl-ink-2)]">
            Drag the moon and the sun to set tonight&apos;s plan
          </p>
        </div>
      </div>

      {/* Interactive Draggable Semi-Circular Clock Arc */}
      <div className="flex flex-col items-center">
        <svg
          ref={svgRef}
          viewBox="0 0 300 165"
          className="h-[168px] w-full max-w-[320px] touch-none select-none"
          onPointerMove={(e) => {
            if (!dragging) return;
            updateFromPointer(e.clientX, e.clientY, dragging);
          }}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
        >
          <defs>
            <linearGradient id="sleepArcGrad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c5cff" />
              <stop offset="52%" stopColor="#c084a8" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
            fill="none"
            stroke="#e4e8f4"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Active sleep arc */}
          <path
            d={sleepArcPath}
            fill="none"
            stroke="url(#sleepArcGrad2)"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Hour ticks & labels (20..10) */}
          {Array.from({ length: 15 }, (_, i) => {
            const arcMin = i * 60;
            const hourLabel = String((20 + i) % 24).padStart(2, '0');
            const outer = polarForArc(arcMin, R - 13);
            const inner = polarForArc(arcMin, R - 18);
            const labelPos = polarForArc(arcMin, R - 29);
            const isMajor = i % 2 === 0;
            return (
              <g key={i}>
                <line
                  x1={outer.x}
                  y1={outer.y}
                  x2={inner.x}
                  y2={inner.y}
                  stroke="#b9c2d8"
                  strokeWidth={isMajor ? 1.6 : 1}
                  strokeLinecap="round"
                />
                {isMajor && (
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 3.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#64748b"
                  >
                    {hourLabel}
                  </text>
                )}
              </g>
            );
          })}

          {/* Center readout */}
          <text
            x={CX}
            y={CY - 22}
            textAnchor="middle"
            className="font-serif-display"
            fontSize="36"
            fill="var(--dl-ink)"
          >
            {sleepLabel}
          </text>
          <text
            x={CX}
            y={CY - 2}
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#64748b"
          >
            {fmtMinutes(bed)} → {fmtMinutes(wake)}
          </text>

          {/* Draggable Moon handle (Bedtime) */}
          <g
            transform={`translate(${pBed.x}, ${pBed.y})`}
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging('bed');
            }}
          >
            <circle r="16" fill="#6338e8" stroke="#ffffff" strokeWidth="3" />
            <path
              d="M2.5 -6.2 A6.8 6.8 0 1 0 6.2 2.5 A5.2 5.2 0 1 1 2.5 -6.2 Z"
              fill="#ffffff"
              transform="translate(-1, 1)"
            />
          </g>

          {/* Draggable Sun handle (Wake-up) */}
          <g
            transform={`translate(${pWake.x}, ${pWake.y})`}
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging('wake');
            }}
          >
            <circle r="16" fill="#f59e0b" stroke="#ffffff" strokeWidth="3" />
            <circle r="4.2" fill="#ffffff" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-6.6"
                x2="0"
                y2="-8.6"
                stroke="#ffffff"
                strokeWidth="1.6"
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        </svg>

        {/* Pills below arc */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#efeaff] px-3 py-1 text-[11.5px] font-semibold text-[#6338e8]">
            <Moon className="h-3 w-3" />
            Bed {fmtMinutes(bed)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3d1] px-3 py-1 text-[11.5px] font-semibold text-[#b87600]">
            <Sun className="h-3 w-3" />
            Wake {fmtMinutes(wake)}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
              sleepGood ? 'bg-[#e0f6ec] text-[#0e9f6e]' : 'bg-[#ffe8ee] text-[#e5486a]'
            }`}
          >
            {sleepGood ? 'On target' : sleepHrs < 7 ? 'Short sleep' : 'Extra rest'}
          </span>
        </div>
      </div>

      {/* Deep-Navy Constellation 7-Night Star Graph (true edge-to-edge canvas!) */}
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#111c3d] to-[#1e2d5c] text-white">
        <div className="relative z-10 flex items-center justify-between px-5 pt-4 text-[11.5px]">
          <span className="font-semibold text-white/90">Last 7 nights</span>
          <span className="font-semibold text-white/90 tabular-nums">
            {hoveredNight !== null
              ? `${chartPoints[hoveredNight].night}: ${chartPoints[hoveredNight].hrs}h`
              : `avg ${avgSleep}h · ${goodNights} good`}
          </span>
        </div>

        <svg viewBox="0 0 420 154" preserveAspectRatio="none" className="block h-[162px] w-full">
          {/* Background twinkling stars */}
          {[
            [18, 22], [44, 62], [72, 18], [96, 88], [122, 40], [156, 12], [184, 72],
            [218, 28], [248, 96], [282, 22], [312, 68], [344, 34], [378, 18], [398, 76],
            [62, 128], [142, 124], [228, 132], [308, 122], [368, 128], [202, 108],
          ].map(([cx, cy], i) => (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={i % 3 === 0 ? 1.8 : 1.2}
              fill="#ffffff"
              animate={{ opacity: [0.2, 0.9, 0.2] }}
              transition={{ duration: 2.4 + (i % 5) * 0.45, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          {/* Horizontal dashed target line spanning end-to-end */}
          <line
            x1="0"
            y1={targetY}
            x2="420"
            y2={targetY}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Constellation connecting polyline */}
          <polyline
            fill="none"
            stroke="rgba(196, 181, 253, 0.78)"
            strokeWidth="2.2"
            strokeLinejoin="round"
            points={chartPoints.map((p) => `${p.x},${p.y}`).join(' ')}
          />

          {/* Glowing 4-point star points with halos */}
          {chartPoints.map((p, idx) => {
            const isGood = p.hrs >= 7.2;
            const haloR = isGood ? 19 : 13;
            const isHov = hoveredNight === idx;
            return (
              <g
                key={p.night}
                transform={`translate(${p.x}, ${p.y})`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNight(idx)}
                onMouseLeave={() => setHoveredNight(null)}
              >
                <motion.circle
                  r={isHov ? haloR + 5 : haloR}
                  fill={isGood ? 'rgba(253, 224, 71, 0.16)' : 'rgba(167, 139, 250, 0.16)'}
                  animate={{ opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 3 + idx * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                />
                {/* Crisp 4-point star glyph */}
                <path
                  d="M0,-9 L2.4,-2.4 L9,0 L2.4,2.4 L0,9 L-2.4,2.4 L-9,0 L-2.4,-2.4 Z"
                  fill={isGood ? '#fde68a' : '#c4b5fd'}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
