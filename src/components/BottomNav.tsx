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
      className="pk-glass-bar safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1 pt-1.5">
        {MOBILE_TABS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'font-semibold text-[#007AFF] dark:text-[#0A84FF]'
                  : 'text-[#8E8E93]'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
