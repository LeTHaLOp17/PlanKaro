import {
  BookText,
  Calendar,
  CalendarHeart,
  Clock,
  Dumbbell,
  Inbox,
  Linkedin,
  Luggage,
  Plus,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react';
import type { TabKey } from '../types';

interface SidebarProps {
  active: TabKey;
  inboxCount: number;
  eventsCount: number;
  linkedinCount: number;
  onChange: (tab: TabKey) => void;
  onQuickAdd: () => void;
}

export function Sidebar({
  active,
  inboxCount,
  eventsCount,
  linkedinCount,
  onChange,
  onQuickAdd,
}: SidebarProps) {
  const navItems: {
    key: TabKey;
    label: string;
    icon: typeof Sun;
    badge?: number;
  }[] = [
    { key: 'aaj', label: 'Aaj', icon: Sun },
    { key: 'calendar', label: 'Calendar', icon: Calendar },
    { key: 'events', label: 'Events & Regs', icon: CalendarHeart, badge: eventsCount },
    { key: 'linkedin', label: 'LinkedIn Studio', icon: Linkedin, badge: linkedinCount },
    { key: 'routine', label: 'Fitness & Routine', icon: Dumbbell },
    { key: 'money', label: 'Money & Budget', icon: Wallet },
    { key: 'trips', label: 'Trips & Purchases', icon: Luggage },
    { key: 'journal', label: 'Journal', icon: BookText },
    { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, badge: inboxCount },
  ];

  return (
    <aside
      style={{ backgroundColor: 'var(--surface-sidebar)', borderColor: 'var(--border-default)' }}
      className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r p-3.5 lg:flex"
    >
      <div className="mb-5 flex items-center gap-2.5 px-2 pt-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-black text-white dark:bg-white dark:text-black">
          <Clock className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-serif-display text-[22px] leading-none text-black dark:text-white">
            PlanKaro
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onQuickAdd}
        className="mb-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#007AFF] text-[13px] font-semibold text-white transition-colors hover:bg-[#0066D6] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF]"
      >
        <Plus className="h-4 w-4 stroke-[2.4]" />
        New Item
        <kbd className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-medium">⌘K</kbd>
      </button>

      <nav aria-label="Sidebar navigation" className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto">
        {navItems.map(({ key, label, icon: Icon, badge }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-9 w-full items-center justify-between rounded-[10px] px-2.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#007AFF]/12 font-semibold text-[#007AFF] dark:bg-[#0A84FF]/20 dark:text-[#0A84FF]'
                  : 'text-[#3C3C43] hover:bg-black/[0.04] dark:text-[#EBEBF5]/80 dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 stroke-[1.9]" aria-hidden="true" />
                {label}
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-[#007AFF] text-white dark:bg-[#0A84FF]'
                      : 'bg-black/[0.07] text-[#3C3C43] dark:bg-white/10 dark:text-[#EBEBF5]/80'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t pt-2.5" style={{ borderColor: 'var(--border-default)' }}>
        <button
          type="button"
          onClick={() => onChange('settings')}
          aria-current={active === 'settings' ? 'page' : undefined}
          className={`flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium transition-colors ${
            active === 'settings'
              ? 'bg-[#007AFF]/12 font-semibold text-[#007AFF] dark:bg-[#0A84FF]/20 dark:text-[#0A84FF]'
              : 'text-[#3C3C43] hover:bg-black/[0.04] dark:text-[#EBEBF5]/80 dark:hover:bg-white/[0.06]'
          }`}
        >
          <Settings className="h-4 w-4 stroke-[1.9]" />
          Settings &amp; Backup
        </button>
      </div>
    </aside>
  );
}
