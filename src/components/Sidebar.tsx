import {
  Calendar,
  CalendarHeart,
  Clock,
  Dumbbell,
  Inbox,
  Linkedin,
  Plus,
  Settings,
  Sun,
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
    { key: 'routine', label: 'Routine & Health', icon: Dumbbell },
    { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, badge: inboxCount },
  ];

  return (
    <aside
      style={{ backgroundColor: 'var(--surface-sidebar)', borderColor: 'var(--border-default)' }}
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r p-4 lg:flex"
    >
      {/* Brand mark */}
      <div className="mb-6 flex items-center gap-3 px-2 pt-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/25">
          <Clock className="h-5 w-5 stroke-[2.3]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-display text-lg font-extrabold leading-none tracking-tight">PlanKaro</p>
          <p className="mt-1 text-[11px] font-medium pk-text-muted">Personal Planner</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onQuickAdd}
        className="mb-5 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition-colors hover:bg-indigo-700"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
        Quick Add
        <kbd className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold">⌘K</kbd>
      </button>

      <nav aria-label="Sidebar navigation" className="flex-1 space-y-1">
        {navItems.map(({ key, label, icon: Icon, badge }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-11 w-full items-center justify-between rounded-xl px-3 text-[13px] font-semibold transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    key === 'inbox'
                      ? 'bg-rose-500 text-white'
                      : isActive
                        ? 'bg-indigo-200/80 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
                        : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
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
          className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-colors ${
            active === 'settings'
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
          }`}
        >
          <Settings className="h-[18px] w-[18px]" />
          Settings &amp; Backup
        </button>
      </div>
    </aside>
  );
}
