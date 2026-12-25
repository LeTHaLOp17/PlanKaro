/**
 * Opt-in GPU-accelerated 3D pointer tilt for elements marked with [data-tilt].
 * Keeps forms, graphs, lists, and regular cards calm and crisp while giving
 * showcase KPI/feature cards subtle tactile 3D tilt + specular light sheen.
 */
export function initCardTilt3D(): () => void {
  if (typeof window === 'undefined') return () => {};
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (prefersReduced || !finePointer) return () => {};

  let activeCard: HTMLElement | null = null;
  let rafId = 0;

  const resetCard = (el: HTMLElement) => {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    delete el.dataset.tilting;
  };

  const onMove = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    const card = target?.closest<HTMLElement>('[data-tilt]') ?? null;

    // Skip inside 3D flip scenes or cards marked data-no-tilt
    if (!card || card.closest('.pk-flip-scene') || card.hasAttribute('data-no-tilt')) {
      if (activeCard) {
        resetCard(activeCard);
        activeCard = null;
      }
      return;
    }

    if (activeCard && activeCard !== card) {
      resetCard(activeCard);
    }
    activeCard = card;

    if (rafId) cancelAnimationFrame(rafId);
    const { clientX, clientY } = e;
    rafId = requestAnimationFrame(() => {
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      // Subtle luxury tilt (±3.2deg on wide cards, ±5deg on compact cards)
      const maxTilt = rect.width > 640 ? 2.2 : 4.5;
      const rx = ((0.5 - py) * maxTilt * 2).toFixed(2);
      const ry = ((px - 0.5) * maxTilt * 2).toFixed(2);
      activeCard.style.setProperty('--rx', `${rx}deg`);
      activeCard.style.setProperty('--ry', `${ry}deg`);
      activeCard.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      activeCard.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      activeCard.dataset.tilting = 'true';
    });
  };

  const onLeave = () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (activeCard) {
      resetCard(activeCard);
      activeCard = null;
    }
  };

  const onDown = (e: PointerEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target?.closest('[data-tilt], [data-ripple]')) return;
    if (target.closest('input, textarea, select')) return;
    const ripple = document.createElement('span');
    ripple.className = 'pk-tap-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 560);
  };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('pointerleave', onLeave, { passive: true });
  window.addEventListener('blur', onLeave);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerdown', onDown);
    document.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);
    if (activeCard) resetCard(activeCard);
  };
}
