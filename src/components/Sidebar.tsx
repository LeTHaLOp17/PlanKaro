import {
  BellRing,
  BookHeart,
  Calendar,
  Flag,
  Flame,
  HeartPulse,
  Home,
  Inbox,
  Luggage,
  Moon,
  Plus,
  Settings,
  Sun,
  Target,
  Users,
  Wallet,
} from 'lucide-react';
import type { TabKey } from '../types';

interface SidebarProps {
  active: TabKey;
  inboxCount: number;
  eventsCount: number;
  dailyScorePct: number;
  isDark: boolean;
  onToggleDark: () => void;
  onChange: (tab: TabKey) => void;
  onQuickAdd: () => void;
}

interface NavItem {
  key: TabKey;
  label: string;
  icon: typeof Home;
  color: string;
  soft: string;
  badge?: number;
}

/**
 * Floating iOS Liquid Glass icon rail with larger, jewel-toned semantic icons.
 */
export function Sidebar({
  active,
  inboxCount,
  dailyScorePct,
  isDark,
  onToggleDark,
  onChange,
  onQuickAdd,
}: SidebarProps) {
  const navItems: NavItem[] = [
    { key: 'aaj', label: 'Today', icon: Home, color: '#0284c7', soft: 'rgba(2, 132, 199, 0.18)' },
    { key: 'calendar', label: 'Calendar', icon: Calendar, color: '#2563eb', soft: 'rgba(37, 99, 235, 0.18)' },
    { key: 'plans', label: 'Plans & Goals', icon: Flag, color: '#4f46e5', soft: 'rgba(79, 70, 229, 0.18)' },
    { key: 'milestones', label: 'Milestones', icon: Target, color: '#7c3aed', soft: 'rgba(124, 58, 237, 0.18)' },
    { key: 'routine', label: 'Health & Fitness', icon: HeartPulse, color: '#059669', soft: 'rgba(5, 150, 105, 0.18)' },
    { key: 'money', label: 'Money', icon: Wallet, color: '#0d9488', soft: 'rgba(13, 148, 136, 0.18)' },
    { key: 'trips', label: 'Trips & Packing', icon: Luggage, color: '#0ea5e9', soft: 'rgba(14, 165, 233, 0.18)' },
    { key: 'family', label: 'Family & Festivals', icon: Users, color: '#e11d48', soft: 'rgba(225, 29, 72, 0.18)' },
    { key: 'journal', label: 'Streaks', icon: Flame, color: '#ea580c', soft: 'rgba(234, 88, 12, 0.20)' },
    { key: 'heatmap', label: 'Journal', icon: BookHeart, color: '#db2777', soft: 'rgba(219, 39, 119, 0.18)' },
    { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, color: '#9333ea', soft: 'rgba(147, 51, 234, 0.18)', badge: inboxCount },
    { key: 'reminders', label: 'Telegram Alerts', icon: BellRing, color: '#d97706', soft: 'rgba(217, 119, 6, 0.20)' },
  ];

  return (
    <aside className="sticky top-0 z-40 hidden h-screen w-[94px] shrink-0 py-4 pl-4 lg:flex">
      <div className="dl-card flex h-full w-[78px] flex-col items-center justify-between rounded-[28px] py-4">
        <div className="flex flex-col items-center gap-2">
          {/* Primary circular + button */}
          <button
            type="button"
            onClick={onQuickAdd}
            title="Quick Add (⌘K)"
            aria-label="Quick Add"
            className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0066ff] to-[#6d4aff] text-white shadow-lg shadow-[#0066ff]/35 transition-transform hover:scale-105"
          >
            <Plus className="h-6 w-6 stroke-[2.5]" />
          </button>

          <nav aria-label="Sidebar navigation" className="flex flex-col items-center gap-1">
            {navItems.map(({ key, label, icon: Icon, color, soft, badge }) => {
              const isActive = active === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange(key)}
                  title={label}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  style={
                    isActive
                      ? { backgroundColor: soft, color }
                      : { color }
                  }
                  className={`group relative flex h-[50px] w-[50px] items-center justify-center rounded-2xl transition-all hover:scale-105 ${
                    isActive
                      ? 'shadow-sm ring-1 ring-white/40 dark:ring-white/15'
                      : 'opacity-85 hover:bg-white/35 hover:opacity-100 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon className={`h-[28px] w-[28px] ${isActive ? 'stroke-[2.7]' : 'stroke-[2.4]'}`} />
                  {typeof badge === 'number' && badge > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#e5486a] ring-2 ring-white/80 dark:ring-[#0e1530]" />
                  )}
                  {/* Tooltip pill */}
                  <span className="pointer-events-none absolute left-[60px] z-50 whitespace-nowrap rounded-xl bg-[#0e1530] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:bg-white dark:text-[#0e1530]">
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onToggleDark}
            title={isDark ? 'Light mode' : 'Dark mode'}
            aria-label="Toggle theme"
            style={{ color: isDark ? '#fbbf24' : '#4f46e5' }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl opacity-90 transition-all hover:scale-105 hover:bg-white/35 hover:opacity-100 dark:hover:bg-white/[0.08]"
          >
            {isDark ? (
              <Sun className="h-[26px] w-[26px] stroke-[2.5]" />
            ) : (
              <Moon className="h-[26px] w-[26px] stroke-[2.5]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChange('settings')}
            title="Settings"
            aria-label="Settings"
            style={{ color: isDark ? '#94a3b8' : '#334155' }}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-all hover:scale-105 ${
              active === 'settings'
                ? 'bg-white/45 shadow-sm dark:bg-white/[0.12]'
                : 'opacity-85 hover:bg-white/35 hover:opacity-100 dark:hover:bg-white/[0.08]'
            }`}
          >
            <Settings className="h-[26px] w-[26px] stroke-[2.5]" />
          </button>

          {/* Mini circular daily score ring */}
          <div className="relative mt-1 flex h-11 w-11 items-center justify-center" title={`Daily score: ${dailyScorePct}%`}>
            <svg viewBox="0 0 36 36" className="h-11 w-11 -rotate-90">
              <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(138,145,171,0.28)" strokeWidth="3.2" />
              <circle
                cx="18"
                cy="18"
                r="14.5"
                fill="none"
                stroke="#0e9f6e"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeDasharray={`${(dailyScorePct / 100) * 91.1} 91.1`}
              />
            </svg>
            <span className="absolute text-[10px] font-bold tabular-nums">{dailyScorePct}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
