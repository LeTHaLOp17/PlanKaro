/**
 * Animated multi-layered SVG fire icon for streaks (No Sugar, Journal, Habits).
 * Uses organic flame curves + warm amber/orange/crimson gradients + subtle flicker.
 */
export function FlameIcon({
  size = 20,
  active = true,
  className = '',
}: {
  size?: number;
  active?: boolean;
  className?: string;
}) {
  if (!active) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M12 2.2c.5 2.4-.6 4.1-1.9 5.5C8.5 9.4 7 11.2 7 14a5 5 0 0 0 10 0c0-2.6-1.4-4.7-2.8-6.4-.3 1.4-1.1 2.2-2.2 2.6.8-2.3.9-5.4 0-8Z"
          fill="#cbd5e1"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`pk-flame ${className}`}
    >
      <defs>
        <linearGradient id="pkFlameOuter" x1="12" y1="22" x2="12" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e11d48" />
          <stop offset="48%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
        <linearGradient id="pkFlameInner" x1="12" y1="20" x2="12" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
      </defs>
      {/* Outer roaring flame */}
      <path
        d="M12.4 1.8c.4 2.8-.7 4.6-2.2 6.2C8.4 9.9 6 11.9 6 15.1A6 6 0 0 0 18 15c0-3-1.6-5.4-3.2-7.3-.3 1.5-1.2 2.4-2.3 2.8.8-2.6 1-5.8-.1-8.7Z"
        fill="url(#pkFlameOuter)"
      />
      {/* Mid hot tongue */}
      <path
        d="M12.1 8.6c.2 1.6-.6 2.8-1.6 3.9-.9 1-1.6 1.9-1.6 3.2a3.1 3.1 0 0 0 6.2 0c0-1.6-.9-2.8-1.8-3.9-.2.8-.7 1.3-1.3 1.5.4-1.3.5-3.1.1-4.7Z"
        fill="url(#pkFlameInner)"
      />
      {/* Bright incandescent core */}
      <ellipse cx="12" cy="17.2" rx="1.6" ry="2" fill="#fffbeb" opacity="0.92" />
    </svg>
  );
}
