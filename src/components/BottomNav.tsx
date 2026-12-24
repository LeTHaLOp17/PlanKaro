import { BookText, Dumbbell, Luggage, Sun, Wallet } from 'lucide-react';
import type { TabKey } from '../types';

interface BottomNavProps {
  active: TabKey;
  inboxCount: number;
  onChange: (tab: TabKey) => void;
}

const MOBILE_TABS: { key: TabKey; label: string; icon: typeof Sun }[] = [
  { key: 'aaj', label: 'Aaj', icon: Sun },
  { key: 'routine', label: 'Fitness', icon: Dumbbell },
  { key: 'money', label: 'Money', icon: Wallet },
  { key: 'trips', label: 'Trips', icon: Luggage },
  { key: 'journal', label: 'Journal', icon: BookText },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="pk-glass-bar safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t-2 lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 pt-1.5">
        {MOBILE_TABS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-extrabold transition-all ${
                isActive
                  ? 'border-2 border-[#1E1A2B] bg-[#FFC93C] text-[#1E1A2B] shadow-[2px_2px_0_#1E1A2B]'
                  : 'text-[#766D8C] dark:text-[#A69AB8]'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
