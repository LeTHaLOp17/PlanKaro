import { CalendarDays, Dumbbell, Inbox, Linkedin, Sun } from 'lucide-react';
import type { TabKey } from '../types';

interface BottomNavProps {
  active: TabKey;
  inboxCount: number;
  onChange: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: typeof Sun }[] = [
  { key: 'aaj', label: 'Aaj', icon: Sun },
  { key: 'events', label: 'Events', icon: CalendarDays },
  { key: 'content', label: 'LinkedIn', icon: Linkedin },
  { key: 'routine', label: 'Routine', icon: Dumbbell },
  { key: 'inbox', label: 'Inbox', icon: Inbox },
];

export function BottomNav({ active, inboxCount, onChange }: BottomNavProps) {
  return (
    <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/80 bg-white/90 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="mx-auto grid max-w-md grid-cols-5 px-2 pt-2">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span>{label}</span>
              {key === 'inbox' && inboxCount > 0 && (
                <span className="absolute right-3 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {inboxCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
