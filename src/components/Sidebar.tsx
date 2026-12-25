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

/**
 * Exact floating 68px icon rail pill matching Day Planner Pro.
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
  const navItems: { key: TabKey; label: string; icon: typeof Home; badge?: number }[] = [
    { key: 'aaj', label: 'Today', icon: Home },
    { key: 'calendar', label: 'Calendar', icon: Calendar },
    { key: 'plans', label: 'Plans & Goals', icon: Flag },
    { key: 'milestones', label: 'Milestones', icon: Target },
    { key: 'routine', label: 'Health & Fitness', icon: HeartPulse },
    { key: 'money', label: 'Money', icon: Wallet },
    { key: 'trips', label: 'Trips & Packing', icon: Luggage },
    { key: 'family', label: 'Family & Festivals', icon: Users },
    { key: 'journal', label: 'Streaks', icon: Flame },
    { key: 'heatmap', label: 'Journal', icon: BookHeart },
  ];

  return (
    <aside className="sticky top-0 z-40 hidden h-screen w-[84px] shrink-0 py-4 pl-4 lg:flex">
      <div className="dl-card flex h-full w-[68px] flex-col items-center justify-between rounded-[26px] py-4">
        <div className="flex flex-col items-center gap-2">
          {/* Primary circular + button */}
          <button
            type="button"
            onClick={onQuickAdd}
            title="Quick Add (⌘K)"
            aria-label="Quick Add"
            className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#3451e8] text-white shadow-md shadow-[#3451e8]/30 transition-transform hover:scale-105"
          >
            <Plus className="h-5 w-5 stroke-[2.4]" />
          </button>

          <nav aria-label="Sidebar navigation" className="flex flex-col items-center gap-1">
            {navItems.map(({ key, label, icon: Icon, badge }) => {
              const isActive = active === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange(key)}
                  title={label}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                    isActive
                      ? 'bg-[#e8ecff] text-[#3451e8] dark:bg-[#5e78ff]/20 dark:text-[#819bff]'
                      : 'text-[#8a91ab] hover:bg-[#f7f8fc] hover:text-[#3451e8] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px] stroke-[1.9]" />
                  {typeof badge === 'number' && badge > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#e5486a]" />
                  )}
                  {/* Tooltip pill */}
                  <span className="pointer-events-none absolute left-[54px] z-50 whitespace-nowrap rounded-xl bg-[#0e1530] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:bg-white dark:text-[#0e1530]">
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {/* Quick-open Right Drawers: Inbox, Reminders & Settings */}
          <button
            type="button"
            onClick={() => onChange('inbox')}
            title="Reels & Inbox (Drawer)"
            aria-label="Reels & Inbox"
            className="group relative flex h-9 w-9 items-center justify-center rounded-xl text-[#8a91ab] transition-colors hover:bg-[#f7f8fc] hover:text-[#ec4899] dark:hover:bg-white/[0.06]"
          >
            <Inbox className="h-[17px] w-[17px]" />
            {inboxCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#ec4899]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChange('reminders')}
            title="Telegram Alerts (Drawer)"
            aria-label="Telegram Alerts"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#8a91ab] transition-colors hover:bg-[#f7f8fc] hover:text-[#0ea5e9] dark:hover:bg-white/[0.06]"
          >
            <BellRing className="h-[17px] w-[17px]" />
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            title={isDark ? 'Light mode' : 'Dark mode'}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#8a91ab] transition-colors hover:bg-[#f7f8fc] hover:text-[#3451e8] dark:hover:bg-white/[0.06]"
          >
            {isDark ? <Sun className="h-[17px] w-[17px]" /> : <Moon className="h-[17px] w-[17px]" />}
          </button>

          <button
            type="button"
            onClick={() => onChange('settings')}
            title="Settings (Drawer)"
            aria-label="Settings"
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
              active === 'settings'
                ? 'bg-[#e8ecff] text-[#3451e8]'
                : 'text-[#8a91ab] hover:bg-[#f7f8fc] hover:text-[#3451e8] dark:hover:bg-white/[0.06]'
            }`}
          >
            <Settings className="h-[17px] w-[17px]" />
          </button>

          {/* Mini circular daily score ring */}
          <div className="relative mt-1 flex h-10 w-10 items-center justify-center" title={`Daily score: ${dailyScorePct}%`}>
            <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
              <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(138,145,171,0.22)" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="14.5"
                fill="none"
                stroke="#0e9f6e"
                strokeWidth="3"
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
