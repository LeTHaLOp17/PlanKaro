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

  return {
    walking: makeSeed(4, 12, [true, true, true, true, false, false, false]),
    running: makeSeed(2, 8, [true, false, true, false, false, false, false]),
    workout: makeSeed(3, 15, [true, true, false, true, false, false, false]),
    playing: makeSeed(1, 6, [false, false, true, false, false, false, false]),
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
