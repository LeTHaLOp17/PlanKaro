import type {
  AuthState,
  FitnessState,
  PlanKaroData,
  StreakTracker,
  WaterSettings,
} from '../types';
import { getLocalDateKey } from './schedule';

const STORAGE_KEY = 'plankaro_data_v1';
const RESET_2027_FLAG = 'plankaro_reset_2027_clean_v1';

function emptyStreak(): StreakTracker {
  return {
    doneToday: false,
    lastCheckedDate: '',
    streak: 0,
    bestStreak: 0,
    week: [false, false, false, false, false, false, false],
  };
}

function defaultAuth(): AuthState {
  return {
    signedIn: false,
    name: 'Friend',
    email: '',
  };
}

function createCleanData(auth: AuthState = defaultAuth()): PlanKaroData {
  const todayKey = getLocalDateKey(new Date());

  return {
    version: 4,
    items: [],
    completions: [],
    captures: [],
    water: {
      bottleSizeL: 4.0,
      dailyGoalL: 4.0,
      intervalMinutes: 90,
      startHour: 8,
      endHour: 22,
      todayLiters: 0,
      lastUpdatedDate: todayKey,
    },
    fitness: {
      todaySteps: 0,
      stepGoal: 10000,
      lastStepsDate: todayKey,
      runs: [],
    },
    journal: [],
    journalStreak: emptyStreak(),
    noSugar: emptyStreak(),
    applications: [],
    birthdays: [],
    moodLog: {},
    money: {
      monthlyBudgetInr: 15000,
      savingsGoalName: 'My Savings Goal',
      savingsGoalInr: 20000,
      savingsCurrentInr: 0,
      expenses: [],
    },
    trips: [],
    purchases: [],
    milestones: [],
    auth,
    settings: {
      sleepStartHour: 23,
      sleepEndHour: 7,
      telegramConnected: false,
      telegramHandle: '',
      followUpIntervalMinutes: 10,
      maxFollowUps: 3,
      theme: 'system',
    },
  };
}

/**
 * One-time clean slate for New Year 2027: wipes all stale 2026 localStorage
 * data (streaks, reminders, old mood/gratitude logs & old planner items) so
 * every device starts fresh with zero previous/dummy data.
 */
function ensure2027CleanSlate(): void {
  try {
    if (localStorage.getItem(RESET_2027_FLAG) === '1') return;
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (
        k === STORAGE_KEY ||
        k.startsWith('plankaro_activity_streaks') ||
        k.startsWith('plankaro_custom_streaks') ||
        k.startsWith('plankaro_telegram_reminders') ||
        k.startsWith('plankaro_mood_') ||
        k.startsWith('plankaro_gratitude_')
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) localStorage.removeItem(k);
    localStorage.setItem(RESET_2027_FLAG, '1');
  } catch {
    // ignore storage errors
  }
}

export function loadData(): PlanKaroData {
  ensure2027CleanSlate();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const clean = createCleanData();
      saveData(clean);
      return clean;
    }
    const parsed = JSON.parse(raw) as Partial<PlanKaroData>;
    const todayKey = getLocalDateKey();

    const water: WaterSettings = {
      bottleSizeL: 4.0,
      dailyGoalL: 4.0,
      intervalMinutes: parsed.water?.intervalMinutes ?? 90,
      startHour: parsed.water?.startHour ?? 8,
      endHour: parsed.water?.endHour ?? 22,
      todayLiters:
        parsed.water?.lastUpdatedDate === todayKey ? (parsed.water?.todayLiters ?? 0) : 0,
      lastUpdatedDate: todayKey,
    };

    const fitness: FitnessState = parsed.fitness
      ? {
          todaySteps:
            parsed.fitness.lastStepsDate === todayKey ? parsed.fitness.todaySteps : 0,
          stepGoal: parsed.fitness.stepGoal ?? 10000,
          lastStepsDate: todayKey,
          runs: Array.isArray(parsed.fitness.runs) ? parsed.fitness.runs : [],
        }
      : { todaySteps: 0, stepGoal: 10000, lastStepsDate: todayKey, runs: [] };

    return {
      version: 4,
      items: Array.isArray(parsed.items) ? parsed.items : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
      captures: Array.isArray(parsed.captures) ? parsed.captures : [],
      water,
      fitness,
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      journalStreak: parsed.journalStreak
        ? {
            ...parsed.journalStreak,
            doneToday: parsed.journalStreak.lastCheckedDate === todayKey,
          }
        : emptyStreak(),
      noSugar: parsed.noSugar
        ? {
            ...parsed.noSugar,
            doneToday: parsed.noSugar.lastCheckedDate === todayKey,
          }
        : emptyStreak(),
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      birthdays: Array.isArray(parsed.birthdays) ? parsed.birthdays : [],
      moodLog: parsed.moodLog ?? {},
      money: parsed.money ?? {
        monthlyBudgetInr: 15000,
        savingsGoalName: 'My Savings Goal',
        savingsGoalInr: 20000,
        savingsCurrentInr: 0,
        expenses: [],
      },
      trips: Array.isArray(parsed.trips) ? parsed.trips : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      auth: parsed.auth ?? defaultAuth(),
      settings: parsed.settings ?? {
        sleepStartHour: 23,
        sleepEndHour: 7,
        telegramConnected: false,
        telegramHandle: '',
        followUpIntervalMinutes: 10,
        maxFollowUps: 3,
        theme: 'system',
      },
    };
  } catch {
    return createCleanData();
  }
}

export function saveData(data: PlanKaroData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save PlanKaro data:', err);
  }
}

export function exportDataAsJson(data: PlanKaroData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `plankaro-backup-${getLocalDateKey()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
