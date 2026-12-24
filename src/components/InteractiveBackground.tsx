import { useEffect, useRef } from 'react';

/**
 * Calm, chill pointer-reactive ambient background.
 * Soft sage, mist, and warm clay orbs gently drift and follow pointer movement.
 * Respects prefers-reduced-motion and stays completely behind UI (pointer-events-none).
 */
export function InteractiveBackground() {
  const blobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      if (blobRef.current) {
        blobRef.current.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Gentle drifting ambient orbs */}
      <div className="pk-orb-a absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full opacity-55 blur-[90px] dark:opacity-35" />
      <div className="pk-orb-b absolute -right-28 top-[22%] h-[380px] w-[380px] rounded-full opacity-45 blur-[95px] dark:opacity-30" />
      <div className="pk-orb-c absolute bottom-[-10%] left-[25%] h-[360px] w-[360px] rounded-full opacity-40 blur-[100px] dark:opacity-25" />

      {/* Pointer-following soft sage glow */}
      <div
        ref={blobRef}
        className="pk-orb-pointer absolute left-0 top-0 h-[480px] w-[480px] rounded-full opacity-40 blur-[100px] will-change-transform dark:opacity-30"
      />
    </div>
  );
}
