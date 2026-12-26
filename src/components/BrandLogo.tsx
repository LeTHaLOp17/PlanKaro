import { motion } from 'framer-motion';

interface BrandLogoProps {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

/**
 * Animated Luxury PlanKaro iOS Squircle Logo.
 * Obsidian → Royal Sapphire liquid glass base with Champagne Gold orbital ring
 * and a gently twinkling North Star spark.
 */
export function BrandLogo({ size = 36, withWordmark = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <motion.span
        whileHover={{ scale: 1.07, rotate: -3 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
        className="relative inline-flex shrink-0 drop-shadow-[0_6px_14px_rgba(30,58,138,0.32)]"
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 128 128" fill="none" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="brandBg" x1="12" y1="8" x2="116" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0b1020" />
              <stop offset="52%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="brandGold" x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#d4a64a" />
              <stop offset="100%" stopColor="#9a6f1d" />
            </linearGradient>
            <linearGradient id="brandSheen" x1="0" y1="0" x2="128" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="120" height="120" rx="30" fill="url(#brandBg)" />
          <rect x="4" y="4" width="120" height="120" rx="30" stroke="url(#brandGold)" strokeWidth="3" strokeOpacity="0.72" />
          <path d="M34 5 H94 A29 29 0 0 1 123 34 V46 C92 60 36 60 5 46 V34 A29 29 0 0 1 34 5 Z" fill="url(#brandSheen)" />
          <motion.circle
            cx="64"
            cy="64"
            r="34"
            stroke="url(#brandGold)"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeDasharray="152 62"
            style={{ transformOrigin: '64px 64px' }}
            animate={{ rotate: [-35, 325] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          />
          <path d="M46 66 L59 79 L85 49" stroke="#f8fafc" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <motion.path
            d="M89 27 L91.8 34.2 L99 37 L91.8 39.8 L89 47 L86.2 39.8 L79 37 L86.2 34.2 Z"
            fill="#fde68a"
            animate={{ opacity: [0.65, 1, 0.65], scale: [0.92, 1.12, 0.92] }}
            style={{ transformOrigin: '89px 37px' }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </motion.span>
      {withWordmark && (
        <span className="font-serif-display text-[22px] leading-none tracking-tight text-[var(--dl-ink)]">
          Plan<span className="italic text-[#b8862b] dark:text-[#e5c07b]">Karo</span>
        </span>
      )}
    </span>
  );
}
