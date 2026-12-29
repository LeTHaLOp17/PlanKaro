import { getLocalDateKey } from './schedule';
import type { PlanKaroData, StreakTracker } from '../types';

export type ActivityStreakKey = 'walking' | 'running' | 'workout' | 'playing';

export interface ActivityStreaksState {
  walking: StreakTracker;
  running: StreakTracker;
  workout: StreakTracker;
  playing: StreakTracker;
}

const STORAGE_KEY = 'plankaro_activity_streaks_v1';

function todayWeekIndex(): number {
  // 0 = Mon .. 6 = Sun
  return (new Date().getDay() + 6) % 7;
}

function makeSeed(streak: number, best: number, week: boolean[]): StreakTracker {
  const idx = todayWeekIndex();
  const doneToday = Boolean(week[idx]);
  return {
    streak,
    bestStreak: best,
    doneToday,
    lastCheckedDate: doneToday ? getLocalDateKey() : '',
    week,
  };
}

export function loadActivityStreaks(): ActivityStreaksState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ActivityStreaksState>;
      if (parsed.walking && parsed.running && parsed.workout && parsed.playing) {
        return parsed as ActivityStreaksState;
      }
    }
  } catch {
    // ignore storage errors
  }

  const empty = [false, false, false, false, false, false, false];
  return {
    walking: makeSeed(0, 0, [...empty]),
    running: makeSeed(0, 0, [...empty]),
    workout: makeSeed(0, 0, [...empty]),
    playing: makeSeed(0, 0, [...empty]),
  };
}

export function saveActivityStreaks(state: ActivityStreaksState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function setStreakDoneToday(tracker: StreakTracker, done: boolean): StreakTracker {
  const idx = todayWeekIndex();
  if (tracker.doneToday === done) {
    return tracker;
  }
  const nextWeek = [...tracker.week];
  nextWeek[idx] = done;
  if (done) {
    const nextStreak = tracker.streak + 1;
    return {
      ...tracker,
      doneToday: true,
      streak: nextStreak,
      bestStreak: Math.max(tracker.bestStreak, nextStreak),
      lastCheckedDate: getLocalDateKey(),
      week: nextWeek,
    };
  }
  const nextStreak = Math.max(0, tracker.streak - 1);
  return {
    ...tracker,
    doneToday: false,
    streak: nextStreak,
    week: nextWeek,
  };
}

/**
 * Checks live Health/Routine data and returns true for each streak
 * that was completed today automatically.
 */
export function computeAutoActivityFlags(data: PlanKaroData): {
  walking: boolean;
  running: boolean;
  workout: boolean;
} {
  const todayKey = getLocalDateKey();

  const walking =
    data.fitness.stepGoal > 0 && data.fitness.todaySteps >= data.fitness.stepGoal;

  const running = data.fitness.runs.some((r) => {
    if (!r.date) return false;
    return r.date.slice(0, 10) === todayKey;
  });

  const workout = data.items.some((item) => {
    if (item.deletedAt || item.type !== 'workout' || item.status !== 'done') return false;
    const dueKey = getLocalDateKey(new Date(item.dueAt));
    const updKey = item.updatedAt ? getLocalDateKey(new Date(item.updatedAt)) : '';
    return dueKey === todayKey || updKey === todayKey;
  });

  return { walking, running, workout };
}

/* ── Removable Default & User-Added Custom Streaks (Isolated per streak & user) ── */

export interface CustomStreak {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  group: 'wellness' | 'activity';
  tip: string;
  accent: string;
  accentEnd: string;
  soft: string;
  tracker: StreakTracker;
  source: 'default' | 'custom';
}

const CUSTOM_KEY_BASE = 'plankaro_custom_streaks_v2';

function scopedKey(userEmail?: string): string {
  const raw = (userEmail || 'default').trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `${CUSTOM_KEY_BASE}_${raw || 'default'}`;
}

function emptyTracker(): StreakTracker {
  return {
    streak: 0,
    bestStreak: 0,
    doneToday: false,
    lastCheckedDate: '',
    week: [false, false, false, false, false, false, false],
  };
}

export function createDefaultCustomStreaks(): CustomStreak[] {
  return [
    {
      id: 'default-water-3l',
      title: 'Drink 3L Water',
      subtitle: 'Hydration habit',
      emoji: '💧',
      group: 'wellness',
      tip: 'Keep a filled bottle on your desk and sip 250ml every hour.',
      accent: '#0284c7',
      accentEnd: '#0ea5e9',
      soft: '#e0f2fe',
      tracker: emptyTracker(),
      source: 'default',
    },
    {
      id: 'default-reading',
      title: 'Read 20 Minutes',
      subtitle: 'Mind & learning',
      emoji: '📚',
      group: 'wellness',
      tip: 'Just 10 pages before sleep beats zero pages every time.',
      accent: '#7c3aed',
      accentEnd: '#4f46e5',
      soft: '#ede9fe',
      tracker: emptyTracker(),
      source: 'default',
    },
    {
      id: 'default-meditate',
      title: 'Meditate / Breathe',
      subtitle: 'Calm & focus',
      emoji: '🧘',
      group: 'wellness',
      tip: 'Five slow deep breaths after waking resets your whole nervous system.',
      accent: '#0d9488',
      accentEnd: '#0e9f6e',
      soft: '#ccfbf1',
      tracker: emptyTracker(),
      source: 'default',
    },
    {
      id: 'default-sunlight',
      title: 'Morning Sunlight',
      subtitle: 'Energy boost',
      emoji: '☀️',
      group: 'activity',
      tip: 'Step outside for 10 minutes within an hour of waking up.',
      accent: '#d97706',
      accentEnd: '#ea580c',
      soft: '#fef3c7',
      tracker: emptyTracker(),
      source: 'default',
    },
  ];
}

export function loadCustomStreaks(userEmail?: string): CustomStreak[] {
  try {
    const raw = localStorage.getItem(scopedKey(userEmail));
    if (raw) {
      const parsed = JSON.parse(raw) as CustomStreak[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const defaults = createDefaultCustomStreaks();
  saveCustomStreaks(defaults, userEmail);
  return defaults;
}

export function saveCustomStreaks(list: CustomStreak[], userEmail?: string): void {
  try {
    localStorage.setItem(scopedKey(userEmail), JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function loadHiddenCoreStreaks(userEmail?: string): string[] {
  try {
    const raw = localStorage.getItem(`${scopedKey(userEmail)}_hidden_core`);
    if (raw) {
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveHiddenCoreStreaks(ids: string[], userEmail?: string): void {
  try {
    localStorage.setItem(`${scopedKey(userEmail)}_hidden_core`, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}
