import type {
  FitnessState,
  Milestone,
  MoneyState,
  PlanKaroData,
  PlannerItem,
  PurchaseItem,
  Trip,
  WaterSettings,
} from '../types';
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

function defaultMoney(todayKey: string, isoNow: string): MoneyState {
  return {
    monthlyBudgetInr: 15000,
    savingsGoalName: 'Goa / Manali Trip Fund',
    savingsGoalInr: 20000,
    savingsCurrentInr: 6500,
    expenses: [
      {
        id: crypto.randomUUID(),
        date: todayKey,
        amountInr: 240,
        category: 'food',
        note: 'Lunch + Cold coffee',
        createdAt: isoNow,
      },
      {
        id: crypto.randomUUID(),
        date: todayKey,
        amountInr: 120,
        category: 'travel',
        note: 'Auto / Metro',
        createdAt: isoNow,
      },
    ],
  };
}

function defaultTrips(): Trip[] {
  const start = new Date();
  start.setDate(start.getDate() + 18);
  const end = new Date(start);
  end.setDate(end.getDate() + 3);
  return [
    {
      id: crypto.randomUUID(),
      name: 'Weekend Getaway',
      destination: 'Jaipur',
      startDate: getLocalDateKey(start),
      endDate: getLocalDateKey(end),
      budgetInr: 8000,
      packing: [
        { id: crypto.randomUUID(), label: 'ID Proof / Aadhar', category: 'essentials', packed: true },
        { id: crypto.randomUUID(), label: '1L Water Bottle', category: 'essentials', packed: false },
        { id: crypto.randomUUID(), label: 'Charger + Power Bank', category: 'tech', packed: false },
        { id: crypto.randomUUID(), label: 'Running Shoes', category: 'clothes', packed: false },
        { id: crypto.randomUUID(), label: 'Medicines / First Aid', category: 'health', packed: false },
        { id: crypto.randomUUID(), label: 'Sunscreen & Facewash', category: 'toiletries', packed: false },
      ],
    },
  ];
}

function defaultPurchases(): PurchaseItem[] {
  return [
    {
      id: crypto.randomUUID(),
      title: 'Running Socks (3-pack)',
      category: 'Fitness',
      estimatedPriceInr: 499,
      priority: 'need',
      bought: false,
    },
    {
      id: crypto.randomUUID(),
      title: 'USB-C Fast Charging Cable',
      category: 'Tech',
      estimatedPriceInr: 599,
      priority: 'need',
      bought: false,
    },
  ];
}

function defaultMilestones(isoNow: string): Milestone[] {
  const nextMonth = new Date();
  nextMonth.setDate(nextMonth.getDate() + 30);
  const twoMonths = new Date();
  twoMonths.setDate(twoMonths.getDate() + 60);

  return [
    {
      id: crypto.randomUUID(),
      title: 'Run a sub-26 min 5K',
      category: 'fitness',
      targetDate: getLocalDateKey(nextMonth),
      note: 'Build consistency with 3 runs/week + hydration.',
      steps: [
        { id: crypto.randomUUID(), label: 'Hit 3 easy 5K runs', done: true },
        { id: crypto.randomUUID(), label: 'Add 1 interval session per week', done: false },
        { id: crypto.randomUUID(), label: 'Hold 5:10 /km pace on test run', done: false },
      ],
      createdAt: isoNow,
    },
    {
      id: crypto.randomUUID(),
      title: 'Publish 10 LinkedIn Posts',
      category: 'career',
      targetDate: getLocalDateKey(twoMonths),
      note: 'Share real build logs, learnings & event recaps.',
      steps: [
        { id: crypto.randomUUID(), label: 'Draft 5 hooks & outlines', done: true },
        { id: crypto.randomUUID(), label: 'Ship PlanKaro build-in-public post', done: false },
        { id: crypto.randomUUID(), label: 'Post consistently every Tuesday', done: false },
      ],
      createdAt: isoNow,
    },
    {
      id: crypto.randomUUID(),
      title: 'Save ₹20,000 Trip Fund',
      category: 'money',
      targetDate: getLocalDateKey(twoMonths),
      note: 'Keep daily spend inside safe budget cap.',
      steps: [
        { id: crypto.randomUUID(), label: 'Reach ₹5,000 saved', done: true },
        { id: crypto.randomUUID(), label: 'Reach ₹12,500 saved', done: false },
        { id: crypto.randomUUID(), label: 'Hit ₹20,000 goal & book tickets', done: false },
      ],
      createdAt: isoNow,
    },
  ];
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
    version: 3,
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
        body: 'Tracking 1L bottles, walking steps, running pace, money budget, trips, packing lists & LinkedIn posts in one Life OS.',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
    ],
    money: defaultMoney(todayKey, isoNow),
    trips: defaultTrips(),
    purchases: defaultPurchases(),
    milestones: defaultMilestones(isoNow),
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
    const parsed = JSON.parse(raw) as Partial<PlanKaroData>;
    const todayKey = getLocalDateKey();
    const isoNow = new Date().toISOString();

    const water: WaterSettings = {
      bottleSizeL: parsed.water?.bottleSizeL ?? 1.0,
      dailyGoalL: parsed.water?.dailyGoalL ?? 3.0,
      intervalMinutes: parsed.water?.intervalMinutes ?? 120,
      startHour: parsed.water?.startHour ?? 8,
      endHour: parsed.water?.endHour ?? 22,
      todayLiters:
        parsed.water?.lastUpdatedDate === todayKey ? (parsed.water?.todayLiters ?? 0) : 0,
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
      version: 3,
      items: Array.isArray(parsed.items) ? parsed.items : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
      captures: Array.isArray(parsed.captures) ? parsed.captures : [],
      water,
      fitness,
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      money: parsed.money ?? defaultMoney(todayKey, isoNow),
      trips: Array.isArray(parsed.trips) ? parsed.trips : defaultTrips(),
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : defaultPurchases(),
      milestones: Array.isArray(parsed.milestones)
        ? parsed.milestones
        : defaultMilestones(isoNow),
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
