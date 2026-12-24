import {
  BookText,
  Calendar,
  CalendarHeart,
  Clock,
  Dumbbell,
  Flag,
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
    { key: 'milestones', label: 'Milestones', icon: Flag },
    { key: 'journal', label: 'Journal', icon: BookText },
    { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, badge: inboxCount },
  ];

  return (
    <aside
      style={{ backgroundColor: 'var(--surface-sidebar)', borderColor: 'var(--border-default)' }}
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r p-4 lg:flex"
    >
      <div className="mb-6 flex items-center gap-2.5 px-2 pt-1">
        <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#5C7C6D] text-white dark:bg-[#8AB09D] dark:text-[#141917]">
          <Clock className="h-4 w-4 stroke-[2.1]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-serif-display text-xl leading-none">PlanKaro</p>
          <p className="mt-0.5 text-[11px] pk-text-muted">Calm daily planner</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onQuickAdd}
        className="mb-5 flex h-10 w-full items-center justify-center gap-2 rounded-2xl bg-[#5C7C6D] text-[13px] font-semibold text-white transition-colors hover:bg-[#496658] dark:bg-[#8AB09D] dark:text-[#141917] dark:hover:bg-[#A2C4B3]"
      >
        <Plus className="h-4 w-4 stroke-[2.2]" />
        Quick Add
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
              className={`flex h-10 w-full items-center justify-between rounded-xl px-3 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#E6EFE9] font-semibold text-[#3C564A] dark:bg-[#8AB09D]/15 dark:text-[#A2C4B3]'
                  : 'text-[#515953] hover:bg-black/[0.03] dark:text-[#C5CEC8] dark:hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
                {label}
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-[#5C7C6D] text-white dark:bg-[#8AB09D] dark:text-[#141917]'
                      : 'bg-black/[0.06] pk-text-muted dark:bg-white/10'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t pt-3" style={{ borderColor: 'var(--border-default)' }}>
        <button
          type="button"
          onClick={() => onChange('settings')}
          aria-current={active === 'settings' ? 'page' : undefined}
          className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] font-medium transition-colors ${
            active === 'settings'
              ? 'bg-[#E6EFE9] font-semibold text-[#3C564A] dark:bg-[#8AB09D]/15 dark:text-[#A2C4B3]'
              : 'text-[#515953] hover:bg-black/[0.03] dark:text-[#C5CEC8]'
          }`}
        >
          <Settings className="h-4 w-4 stroke-[1.8]" />
          Settings &amp; Backup
        </button>
      </div>
    </aside>
  );
}
