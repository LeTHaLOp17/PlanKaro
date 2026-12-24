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
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r-2 p-4 lg:flex"
    >
      <div className="mb-5 flex items-center gap-3 px-1 pt-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#1E1A2B] bg-[#FFC93C] text-[#1E1A2B] shadow-[2px_2px_0_#1E1A2B] dark:border-white/40">
          <Clock className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-display text-xl font-extrabold leading-none">PlanKaro!</p>
          <p className="mt-0.5 text-[11px] font-bold pk-text-muted">Your fun Life OS</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onQuickAdd}
        className="mb-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1E1A2B] bg-[#FF5C35] text-sm font-extrabold text-white shadow-[3px_3px_0_#1E1A2B] transition-all hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1E1A2B] dark:border-white/30"
      >
        <Plus className="h-4 w-4 stroke-[3]" />
        Add Something!
      </button>

      <nav aria-label="Sidebar navigation" className="no-scrollbar flex-1 space-y-1 overflow-y-auto">
        {navItems.map(({ key, label, icon: Icon, badge }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-10 w-full items-center justify-between rounded-xl px-3 text-[13px] font-bold transition-all ${
                isActive
                  ? 'border-2 border-[#1E1A2B] bg-[#FFC93C] text-[#1E1A2B] shadow-[2px_2px_0_#1E1A2B] dark:border-white/40'
                  : 'text-[#4A435D] hover:bg-black/[0.05] dark:text-[#DDD4E8] dark:hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                {label}
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    isActive
                      ? 'bg-[#1E1A2B] text-white'
                      : 'bg-[#FF5C35] text-white'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t-2 pt-3" style={{ borderColor: 'var(--border-default)' }}>
        <button
          type="button"
          onClick={() => onChange('settings')}
          aria-current={active === 'settings' ? 'page' : undefined}
          className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] font-bold transition-all ${
            active === 'settings'
              ? 'border-2 border-[#1E1A2B] bg-[#FFC93C] text-[#1E1A2B] shadow-[2px_2px_0_#1E1A2B]'
              : 'text-[#4A435D] hover:bg-black/[0.05] dark:text-[#DDD4E8]'
          }`}
        >
          <Settings className="h-4 w-4 stroke-[2.2]" />
          Settings &amp; Backup
        </button>
      </div>
    </aside>
  );
}
