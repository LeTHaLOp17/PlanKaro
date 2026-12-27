import { useEffect, useState } from 'react';
import { phaseFor, type Phase } from '../components/planner/DayScene';

const STORAGE_KEY = 'plankaro_day_phase_v1';
const EVENT_NAME = 'plankaro:dayphase';

export function getSharedDayPhase(): Phase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) as Phase | null;
    if (raw === 'dawn' || raw === 'day' || raw === 'dusk' || raw === 'night') {
      return raw;
    }
  } catch {
    // ignore storage failures
  }
  const now = new Date();
  return phaseFor(now.getHours() * 60 + now.getMinutes());
}

export function setSharedDayPhase(phase: Phase): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.ibl = phase;
  }
  try {
    localStorage.setItem(STORAGE_KEY, phase);
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(new CustomEvent<Phase>(EVENT_NAME, { detail: phase }));
}

export function useSharedDayPhase(): Phase {
  const [phase, setPhase] = useState<Phase>(() => getSharedDayPhase());

  useEffect(() => {
    document.documentElement.dataset.ibl = phase;
  }, [phase]);

  useEffect(() => {
    const onCustom = (e: Event) => {
      const next = (e as CustomEvent<Phase>).detail;
      if (next) setPhase(next);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setPhase(e.newValue as Phase);
      }
    };
    window.addEventListener(EVENT_NAME, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return phase;
}
