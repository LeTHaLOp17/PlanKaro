import type { FitnessState, PlanKaroData, PlannerItem, WaterSettings } from '../types';
import { getLocalDateKey, quickChipDate } from './schedule';

const STORAGE_KEY = 'plankaro_data_v1';

function defaultWater(todayKey: string): WaterSettings {
  return {
    bottleSizeL: 1.0,
    dailyGoalL: 3.0,
    intervalMinutes: 120,
    startHour: 8,
    endHour: 22,
    todayLiters: 1.0,
    lastUpdatedDate: todayKey,
  };
}

function defaultFitness(todayKey: string, isoNow: string): FitnessState {
  return {
    todaySteps: 4850,
    stepGoal: 10000,
    lastStepsDate: todayKey,
    runs: [
      {
        id: crypto.randomUUID(),
        date: isoNow,
        distanceKm: 5.0,
        durationMinutes: 28.5,
        notes: 'Morning easy pace run',
      },
    ],
  };
}

function createSeedData(): PlanKaroData {
  const now = new Date();
  const isoNow = now.toISOString();
  const todayKey = getLocalDateKey(now);
  const evening = quickChipDate('aaj_shaam', now).toISOString();
  const tomorrowMorning = quickChipDate('kal_subah', now).toISOString();
  const inThreeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  inThreeDays.setHours(17, 0, 0, 0);

  const items: PlannerItem[] = [
    {
      id: crypto.randomUUID(),
      type: 'linkedin',
      title: 'Post: Building my own personal planner on Windows for iPhone',
      notes: 'Hook: Bina Mac ke iPhone ke liye app kaise banayi? Add 3 takeaways + screenshot.',
      dueAt: tomorrowMorning,
      repeatRule: 'none',
      priority: 'high',
      status: 'active',
      linkedinStage: 'draft',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: crypto.randomUUID(),
      type: 'registration',
      title: 'Tech Meetup / Hackathon Registration',
      notes: 'Deadline miss mat karna — team name aur GitHub link ready rakhna.',
      dueAt: inThreeDays.toISOString(),
      repeatRule: 'none',
      priority: 'high',
      status: 'active',
      registrationFeeInr: 0,
      registrationDone: false,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: crypto.randomUUID(),
      type: 'assignment',
      title: 'Data Structures Lab Assignment',
      course: 'DSA',
      notes: 'Submit PDF with complexity analysis before 5 PM.',
      dueAt: tomorrowMorning,
      repeatRule: 'none',
      priority: 'high',
      status: 'active',
      important: true,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: crypto.randomUUID(),
      type: 'event',
      title: 'Family Function / College Fest Prep',
      notes: 'Outfit aur travel timing confirm karni hai.',
      dueAt: quickChipDate('is_weekend', now).toISOString(),
      repeatRule: 'none',
      priority: 'medium',
      status: 'active',
      location: 'City Venue',
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: crypto.randomUUID(),
      type: 'workout',
      title: 'Strength Training — Push Day',
      notes: 'Warmup 10 min, then compound lifts.',
      dueAt: evening,
      repeatRule: 'weekdays',
      priority: 'medium',
      status: 'active',
      daysOfWeek: [1, 2, 4, 5],
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];

  return {
    version: 2,
    items,
    completions: [],
    captures: [
      {
        id: crypto.randomUUID(),
        source: 'reel',
        text: 'LinkedIn carousel idea: 5 free tools for students & builders',
        url: 'https://www.instagram.com/',
        note: 'Weekend pe draft banana hai',
        suggestedType: 'linkedin',
        status: 'inbox',
        createdAt: isoNow,
      },
    ],
    water: defaultWater(todayKey),
    fitness: defaultFitness(todayKey, isoNow),
    journal: [
      {
        id: crypto.randomUUID(),
        date: todayKey,
        mood: 'good',
        title: 'Started building PlanKaro',
        body: 'Decided to track 1L bottles, walking steps, running pace, assignments, and LinkedIn posts all in one place.',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
    ],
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

export function loadData(): PlanKaroData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedData();
      saveData(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<PlanKaroData> & {
      water?: Partial<WaterSettings> & { todayCount?: number; dailyGoal?: number };
    };
    const todayKey = getLocalDateKey();
    const isoNow = new Date().toISOString();

    // Migrate v1 glass-based water state cleanly to 1L bottles
    const water: WaterSettings = {
      bottleSizeL: parsed.water?.bottleSizeL ?? 1.0,
      dailyGoalL: parsed.water?.dailyGoalL ?? 3.0,
      intervalMinutes: parsed.water?.intervalMinutes ?? 120,
      startHour: parsed.water?.startHour ?? 8,
      endHour: parsed.water?.endHour ?? 22,
      todayLiters:
        parsed.water?.lastUpdatedDate === todayKey
          ? (parsed.water?.todayLiters ?? 0)
          : 0,
      lastUpdatedDate: todayKey,
    };

    const fitness: FitnessState = parsed.fitness
      ? {
          ...parsed.fitness,
          todaySteps:
            parsed.fitness.lastStepsDate === todayKey ? parsed.fitness.todaySteps : 0,
          lastStepsDate: todayKey,
          runs: Array.isArray(parsed.fitness.runs) ? parsed.fitness.runs : [],
        }
      : defaultFitness(todayKey, isoNow);

    return {
      version: 2,
      items: Array.isArray(parsed.items) ? parsed.items : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
      captures: Array.isArray(parsed.captures) ? parsed.captures : [],
      water,
      fitness,
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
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
    return createSeedData();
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
