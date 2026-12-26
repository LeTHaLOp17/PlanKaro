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

const PRIMARY_TABS: { key: TabKey; label: string; icon: typeof Sun; color: string; soft: string }[] = [
  { key: 'aaj', label: 'Today', icon: Sun, color: '#f59e0b', soft: 'rgba(245, 158, 11, 0.18)' },
  { key: 'calendar', label: 'Calendar', icon: Calendar, color: '#2563eb', soft: 'rgba(37, 99, 235, 0.18)' },
  { key: 'routine', label: 'Health', icon: Dumbbell, color: '#059669', soft: 'rgba(5, 150, 105, 0.18)' },
  { key: 'money', label: 'Money', icon: Wallet, color: '#0d9488', soft: 'rgba(13, 148, 136, 0.18)' },
];

const MORE_ITEMS: { key: TabKey; label: string; icon: typeof Sun; color: string; soft: string }[] = [
  { key: 'plans', label: 'Plans & Goals', icon: Flag, color: '#4f46e5', soft: 'rgba(79, 70, 229, 0.18)' },
  { key: 'milestones', label: 'Milestones', icon: Target, color: '#7c3aed', soft: 'rgba(124, 58, 237, 0.18)' },
  { key: 'trips', label: 'Trips & Pack', icon: Luggage, color: '#0ea5e9', soft: 'rgba(14, 165, 233, 0.18)' },
  { key: 'family', label: 'Family & Fest', icon: Users, color: '#e11d48', soft: 'rgba(225, 29, 72, 0.18)' },
  { key: 'journal', label: 'Streaks', icon: Flame, color: '#ea580c', soft: 'rgba(234, 88, 12, 0.20)' },
  { key: 'heatmap', label: 'Journal', icon: BookHeart, color: '#db2777', soft: 'rgba(219, 39, 119, 0.18)' },
  { key: 'inbox', label: 'Reels & Inbox', icon: Inbox, color: '#9333ea', soft: 'rgba(147, 51, 234, 0.18)' },
  { key: 'reminders', label: 'Alerts', icon: BellRing, color: '#d97706', soft: 'rgba(217, 119, 6, 0.20)' },
  { key: 'settings', label: 'Settings', icon: Settings, color: '#475569', soft: 'rgba(71, 85, 105, 0.18)' },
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
          {PRIMARY_TABS.map(({ key, label, icon: Icon, color, soft }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => pick(key)}
                aria-current={isActive ? 'page' : undefined}
                style={isActive ? { backgroundColor: soft, color } : { color }}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] transition-all ${
                  isActive ? 'font-bold shadow-sm' : 'font-medium opacity-85'
                }`}
              >
                <Icon className={`h-[26px] w-[26px] ${isActive ? 'stroke-[2.4]' : 'stroke-[2.1]'}`} />
                <span className="text-[var(--dl-ink)]">{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="More pages"
            style={
              isMoreActive
                ? { backgroundColor: 'rgba(109, 74, 255, 0.18)', color: '#6d4aff' }
                : { color: '#6d4aff' }
            }
            className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] transition-all ${
              isMoreActive ? 'font-bold shadow-sm' : 'font-medium opacity-85'
            }`}
          >
            <LayoutGrid className={`h-[26px] w-[26px] ${isMoreActive ? 'stroke-[2.4]' : 'stroke-[2.1]'}`} />
            <span className="text-[var(--dl-ink)]">More</span>
            {inboxCount > 0 && (
              <span className="absolute right-3 top-2 h-2.5 w-2.5 rounded-full bg-[#e5486a] ring-2 ring-white/80 dark:ring-[#0e1530]" />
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
                  className="safe-bottom w-full rounded-t-[30px] border-t border-[var(--dl-line)] bg-[var(--dl-surface)] p-5 shadow-2xl backdrop-blur-2xl"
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
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)]"
                    >
                      <X className="h-5 w-5" />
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
                            className="flex h-12 w-12 items-center justify-center rounded-2xl"
                            style={{ backgroundColor: soft, color }}
                          >
                            <Icon className="h-6 w-6 stroke-[2.2]" />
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
