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
    { key: 'aaj', label: 'Aaj (Overview)', icon: Sun },
    { key: 'calendar', label: 'Calendar', icon: Calendar },
    { key: 'events', label: 'Events & Regs', icon: CalendarHeart, badge: eventsCount },
    { key: 'linkedin', label: 'LinkedIn Studio', icon: Linkedin, badge: linkedinCount },
    { key: 'routine', label: 'Fitness & Routine', icon: Dumbbell },
    { key: 'money', label: 'Money & Budget', icon: Wallet },
    { key: 'trips', label: 'Trips & Purchases', icon: Luggage },
    { key: 'journal', label: 'Daily Journal', icon: BookText },
    { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, badge: inboxCount },
  ];

  return (
    <aside className="pk-glass-bar sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r p-4 lg:flex">
      <div className="mb-5 flex items-center gap-3 px-2 pt-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-600/30">
          <Clock className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-display text-lg font-extrabold leading-none tracking-tight">PlanKaro</p>
          <p className="mt-1 text-[11px] font-medium pk-text-muted">Personal Life OS</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onQuickAdd}
        className="mb-4 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-sm font-bold text-white shadow-lg shadow-purple-600/25 transition-opacity hover:opacity-95"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
        Quick Add
        <kbd className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold">⌘K</kbd>
      </button>

      <nav aria-label="Sidebar navigation" className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map(({ key, label, icon: Icon, badge }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-10 w-full items-center justify-between rounded-xl px-3 text-[13px] font-semibold transition-colors ${
                isActive
                  ? 'bg-purple-600/15 text-purple-700 ring-1 ring-inset ring-purple-500/20 dark:bg-purple-500/20 dark:text-purple-200 dark:ring-purple-400/25'
                  : 'text-slate-600 hover:bg-purple-500/10 hover:text-purple-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                {label}
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    key === 'inbox'
                      ? 'bg-rose-500 text-white'
                      : isActive
                        ? 'bg-purple-600 text-white'
                        : 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300'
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
          className={`flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-colors ${
            active === 'settings'
              ? 'bg-purple-600/15 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200'
              : 'text-slate-600 hover:bg-purple-500/10 hover:text-purple-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Settings className="h-[17px] w-[17px]" />
          Settings &amp; Backup
        </button>
      </div>
    </aside>
  );
}
