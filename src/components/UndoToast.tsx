import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';

interface UndoToastProps {
  label: string | null;
  onUndo: () => void;
  onDismiss: () => void;
  durationMs?: number;
  /** Unique key per undo event so the progress bar resets smoothly */
  toastKey?: string | number;
}

/**
 * Floating iOS Liquid Glass undo toast with spring entrance,
 * depleting progress bar, and tactile Undo feedback.
 */
export function UndoToast({
  label,
  onUndo,
  onDismiss,
  durationMs = 5000,
  toastKey,
}: UndoToastProps) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {label && (
        <motion.div
          key={toastKey ?? label}
          initial={{ opacity: 0, y: 28, scale: 0.94, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 20, scale: 0.94, filter: 'blur(6px)' }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-[94px] left-1/2 z-[9995] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 overflow-hidden rounded-2xl border border-white/25 bg-[#0b1020]/88 text-white shadow-[0_20px_50px_-14px_rgba(0,0,0,0.65)] backdrop-blur-2xl lg:bottom-6"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs font-medium">
            <span className="truncate">{label}</span>
            <div className="flex shrink-0 items-center gap-1.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                onClick={onUndo}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066ff]/25 px-2.5 py-1.5 text-[11.5px] font-bold text-[#60a5fa] ring-1 ring-[#60a5fa]/35 transition-colors hover:bg-[#0066ff]/40"
              >
                <motion.span
                  whileHover={{ rotate: -180 }}
                  transition={{ duration: 0.35 }}
                  className="inline-flex"
                >
                  <RotateCcw className="h-3.5 w-3.5 stroke-[2.4]" />
                </motion.span>
                Undo
              </motion.button>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Live depleting progress bar */}
          <div className="h-[3px] w-full bg-white/10">
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: durationMs / 1000, ease: 'linear' }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#38bdf8] via-[#818cf8] to-[#c084fc]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
