import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface RightDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  accent?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Reusable spring-animated Right Drawer rendered via createPortal directly into
 * document.body so it always slides cleanly over the visible viewport without
 * ever getting trapped inside a scrolled container or transformed card.
 */
export function RightDrawer({
  open,
  title,
  subtitle,
  badge,
  accent = '#3451e8',
  onClose,
  children,
}: RightDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="right-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[9990] flex justify-end bg-[#0e1530]/45 backdrop-blur-[3px]"
        >
          <motion.aside
            key="right-drawer-panel"
            role="dialog"
            aria-label={title}
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full flex-col overflow-hidden bg-[var(--dl-bg)] shadow-2xl sm:m-3 sm:h-[calc(100%-24px)] sm:max-w-[580px] sm:rounded-[28px] sm:border sm:border-[var(--dl-line)]"
          >
            {/* Sticky drawer header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--dl-line)] bg-[var(--dl-surface)] px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                {badge && (
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ background: accent }}
                  >
                    {badge}
                  </span>
                )}
                <div className="min-w-0">
                  <h2 className="truncate font-serif-display text-[22px] leading-none text-[var(--dl-ink)]">
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="mt-1 truncate text-[11px] font-medium pk-text-muted">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--dl-surface-2)] text-[var(--dl-ink-2)] transition hover:bg-[var(--dl-line)] hover:text-[var(--dl-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable drawer content */}
            <div className="dl-scroll flex-1 overflow-y-auto p-4 sm:p-5">
              {children}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
