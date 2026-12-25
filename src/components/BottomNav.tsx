import { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  BookHeart,
  Calendar,
  Dumbbell,
  Flag,
  Flame,
  Inbox,
  LayoutGrid,
  Luggage,
  Settings,
  Sun,
  Target,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { TabKey } from '../types';

interface BottomNavProps {
  active: TabKey;
  inboxCount: number;
  onChange: (tab: TabKey) => void;
}

const PRIMARY_TABS: { key: TabKey; label: string; icon: typeof Sun }[] = [
  { key: 'aaj', label: 'Today', icon: Sun },
  { key: 'calendar', label: 'Calendar', icon: Calendar },
  { key: 'routine', label: 'Health', icon: Dumbbell },
  { key: 'money', label: 'Money', icon: Wallet },
];

const MORE_ITEMS: { key: TabKey; label: string; icon: typeof Sun; color: string; soft: string }[] = [
  { key: 'plans', label: 'Plans & Goals', icon: Flag, color: '#3451e8', soft: '#e8ecff' },
  { key: 'milestones', label: 'Milestones', icon: Target, color: '#7c5cff', soft: '#efeaff' },
  { key: 'trips', label: 'Trips & Pack', icon: Luggage, color: '#0284c7', soft: '#e0f2fe' },
  { key: 'family', label: 'Family & Fest', icon: Users, color: '#e5486a', soft: '#ffe8ee' },
  { key: 'journal', label: 'Streaks', icon: Flame, color: '#ea580c', soft: '#ffedd5' },
  { key: 'heatmap', label: 'Journal', icon: BookHeart, color: '#db2777', soft: '#fce7f3' },
  { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, color: '#7c3aed', soft: '#ede9fe' },
  { key: 'reminders', label: 'Alerts', icon: BellRing, color: '#0d9488', soft: '#ccfbf1' },
  { key: 'settings', label: 'Settings', icon: Settings, color: '#475569', soft: '#f1f5f9' },
];

export function BottomNav({ active, inboxCount, onChange }: BottomNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const isMoreActive = MORE_ITEMS.some((i) => i.key === active);

  const pick = (tab: TabKey) => {
    setMoreOpen(false);
    onChange(tab);
  };

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="pk-glass-bar safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 pt-1.5 pb-1">
          {PRIMARY_TABS.map(({ key, label, icon: Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => pick(key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#e8ecff] font-bold text-[#3451e8] dark:bg-[#5e78ff]/20 dark:text-[#819bff]'
                    : 'text-[#79827B] dark:text-[#8A968F]'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
                <span>{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="More pages"
            className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-medium transition-colors ${
              isMoreActive
                ? 'bg-[#e8ecff] font-bold text-[#3451e8] dark:bg-[#5e78ff]/20 dark:text-[#819bff]'
                : 'text-[#79827B] dark:text-[#8A968F]'
            }`}
          >
            <LayoutGrid className="h-5 w-5" />
            <span>More</span>
            {inboxCount > 0 && (
              <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-[#e5486a]" />
            )}
          </button>
        </div>
      </nav>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {moreOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMoreOpen(false)}
                className="fixed inset-0 z-[9990] flex items-end bg-[#0e1530]/50 backdrop-blur-[2px] lg:hidden"
              >
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  onClick={(e) => e.stopPropagation()}
                  className="safe-bottom w-full rounded-t-[30px] border-t border-[var(--dl-line)] bg-[var(--dl-surface)] p-5 shadow-2xl"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="font-serif-display text-[24px] leading-none">All Pages</h2>
                      <p className="mt-0.5 text-xs pk-text-muted">Jump anywhere in PlanKaro</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMoreOpen(false)}
                      aria-label="Close menu"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pb-2">
                    {MORE_ITEMS.map(({ key, label, icon: Icon, color, soft }) => {
                      const isActive = active === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => pick(key)}
                          className={`relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition active:scale-95 ${
                            isActive
                              ? 'border-[#3451e8] bg-[#e8ecff]/70 dark:bg-[#3451e8]/20'
                              : 'border-[var(--dl-line)] bg-[var(--dl-surface-2)]/60'
                          }`}
                        >
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-xl"
                            style={{ backgroundColor: soft, color }}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-bold leading-tight text-[var(--dl-ink)]">
                            {label}
                          </span>
                          {key === 'inbox' && inboxCount > 0 && (
                            <span className="absolute right-2 top-2 rounded-full bg-[#e5486a] px-1.5 py-0.5 text-[9px] font-bold text-white">
                              {inboxCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
