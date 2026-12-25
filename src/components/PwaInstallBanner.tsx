import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'plankaro_pwa_tip_dismissed_v1';

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      Boolean((window.navigator as any).standalone);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isIos && !isStandalone && !dismissed) {
      setShowIosTip(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [dismissed]);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosTip(false);
    setDeferredPrompt(null);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          key="offline-pill"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-20 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#0e1530] px-3.5 py-2 text-[11px] font-bold text-white shadow-lg lg:bottom-4"
        >
          <WifiOff className="h-3.5 w-3.5 text-[#ffc53d]" />
          Offline mode — saved locally
        </motion.div>
      )}

      {!dismissed && (deferredPrompt || showIosTip) && (
        <motion.div
          key="install-pill"
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          className="fixed bottom-20 left-4 z-40 flex max-w-xs items-center gap-2.5 rounded-2xl border border-[#c7d2fe] bg-white/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md dark:border-[#3451e8]/40 dark:bg-[#141a2e]/95 lg:bottom-5 lg:left-24"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8ecff] text-[#3451e8]">
            {deferredPrompt ? <Download className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-tight text-[var(--dl-ink)]">Install PlanKaro</p>
            <p className="mt-0.5 text-[10.5px] leading-tight pk-text-muted">
              {deferredPrompt
                ? 'One click to add as a standalone app'
                : 'Tap Share → Add to Home Screen on iPhone'}
            </p>
          </div>
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstall}
              className="shrink-0 rounded-full bg-[#3451e8] px-3 py-1 text-[10.5px] font-bold text-white hover:bg-[#2238c2]"
            >
              Install
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install banner"
            className="shrink-0 rounded-full p-1 text-[var(--dl-ink-3)] hover:text-[var(--dl-ink)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
