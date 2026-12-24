interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Clean iOS grouped surface card (keeps prop signature stable).
 */
export function SpotlightCard({ children, className = '' }: SpotlightCardProps) {
  return (
    <div className={`pk-card transition-colors hover:border-[#007AFF]/40 dark:hover:border-[#0A84FF]/40 ${className}`}>
      {children}
    </div>
  );
}
