import type { PlanKaroData, PlannerItem } from '../types';
import { getLocalDateKey, quickChipDate } from './schedule';

const STORAGE_KEY = 'plankaro_data_v1';

function createSeedData(): PlanKaroData {
  const now = new Date();
  const isoNow = now.toISOString();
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
    version: 1,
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
    water: {
      dailyGoal: 8,
      intervalMinutes: 120,
      startHour: 8,
      endHour: 22,
      todayCount: 2,
      lastUpdatedDate: getLocalDateKey(now),
    },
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
    const parsed = JSON.parse(raw) as PlanKaroData;
    const todayKey = getLocalDateKey();
    if (parsed.water && parsed.water.lastUpdatedDate !== todayKey) {
      parsed.water.todayCount = 0;
      parsed.water.lastUpdatedDate = todayKey;
    }
    return parsed;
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
