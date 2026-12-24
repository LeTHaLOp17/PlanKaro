import { BookText, CalendarHeart, Dumbbell, Linkedin, Sun } from 'lucide-react';
import type { TabKey } from '../types';

interface BottomNavProps {
  active: TabKey;
  inboxCount: number;
  onChange: (tab: TabKey) => void;
}

const MOBILE_TABS: { key: TabKey; label: string; icon: typeof Sun }[] = [
  { key: 'aaj', label: 'Aaj', icon: Sun },
  { key: 'events', label: 'Events', icon: CalendarHeart },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { key: 'routine', label: 'Fitness', icon: Dumbbell },
  { key: 'journal', label: 'Journal', icon: BookText },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="pk-glass-bar safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1.5 pt-1.5">
        {MOBILE_TABS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-purple-600 dark:text-purple-300'
                  : 'text-slate-500 hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
