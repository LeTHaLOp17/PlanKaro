import type {
  ApplicationEntry,
  AuthState,
  BirthdayEntry,
  FitnessState,
  JournalMood,
  Milestone,
  MoneyState,
  PlanKaroData,
  PlannerItem,
  PurchaseItem,
  StreakTracker,
  Trip,
  WaterSettings,
} from '../types';
import { getLocalDateKey, quickChipDate } from './schedule';

const STORAGE_KEY = 'plankaro_data_v1';

function defaultWater(todayKey: string): WaterSettings {
  return {
    bottleSizeL: 4.0,
    dailyGoalL: 4.0,
    intervalMinutes: 90,
    startHour: 8,
    endHour: 22,
    todayLiters: 1.5,
    lastUpdatedDate: todayKey,
  };
}

function defaultBirthdays(): BirthdayEntry[] {
  return [
    { id: crypto.randomUUID(), name: 'Aarav', relation: 'Friend', date: '12-29' },
    { id: crypto.randomUUID(), name: 'Diya', relation: 'Sister', date: '01-14' },
    { id: crypto.randomUUID(), name: 'Mom', relation: 'Family', date: '03-08' },
  ];
}

function defaultMoodLog(): Record<string, JournalMood> {
  const out: Record<string, JournalMood> = {};
  const moods: JournalMood[] = ['okay', 'good', 'great', 'good', 'low', 'good', 'great'];
  const now = new Date();
  for (let i = 1; i <= 18; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    out[getLocalDateKey(d)] = moods[i % moods.length];
  }
  return out;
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
    savingsGoalName: 'Jaipur Trip Fund',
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
      title: 'Read 30 pages of Atomic Habits',
      category: 'study',
      targetDate: getLocalDateKey(twoMonths),
      note: 'Build a calm daily reading habit before sleep.',
      steps: [
        { id: crypto.randomUUID(), label: 'Finish Chapter 1–3', done: true },
        { id: crypto.randomUUID(), label: 'Read 10 pages every night', done: false },
        { id: crypto.randomUUID(), label: 'Write summary notes in Journal', done: false },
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

function defaultJournalStreak(todayKey: string): StreakTracker {
  return {
    doneToday: false,
    lastCheckedDate: '',
    streak: 6,
    bestStreak: 14,
    week: [true, true, true, false, false, false, false],
  };
  void todayKey;
}

function defaultNoSugarStreak(todayKey: string): StreakTracker {
  return {
    doneToday: false,
    lastCheckedDate: '',
    streak: 9,
    bestStreak: 21,
    week: [true, true, true, false, false, false, false],
  };
  void todayKey;
}

function defaultApplications(): ApplicationEntry[] {
  const today = new Date();
  const inTwoDays = new Date(today);
  inTwoDays.setDate(today.getDate() + 2);
  const inFiveDays = new Date(today);
  inFiveDays.setDate(today.getDate() + 5);
  return [
    {
      id: crypto.randomUUID(),
      title: 'Frontend Intern Application',
      org: 'Product Studio',
      kind: 'job',
      status: 'followup_due',
      appliedDate: getLocalDateKey(today),
      followUpDate: getLocalDateKey(inTwoDays),
      notes: 'Send polite follow-up email if no reply by afternoon.',
    },
    {
      id: crypto.randomUUID(),
      title: 'National Hackathon Registration',
      org: 'Dev Community',
      kind: 'hackathon',
      status: 'applied',
      appliedDate: getLocalDateKey(today),
      followUpDate: getLocalDateKey(inFiveDays),
      deadlineDate: getLocalDateKey(inFiveDays),
      notes: 'Team confirmation pending.',
    },
  ];
}

function defaultAuth(): AuthState {
  return {
    signedIn: false,
    name: 'Friend',
    email: '',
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
      type: 'task',
      title: 'Review weekly goals & clean desk',
      notes: 'Quick reset before tomorrow starts.',
      dueAt: evening,
      repeatRule: 'none',
      priority: 'medium',
      status: 'active',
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
        text: 'Study workflow idea: 25/5 focus sprints for DSA practice',
        url: 'https://www.instagram.com/',
        note: 'Try this weekend',
        suggestedType: 'assignment',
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
        body: 'Tracking 1L bottles, walking steps, running pace, money budget, trips, packing lists & milestones all in one place.',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
    ],
    journalStreak: defaultJournalStreak(todayKey),
    noSugar: defaultNoSugarStreak(todayKey),
    applications: defaultApplications(),
    birthdays: defaultBirthdays(),
    moodLog: defaultMoodLog(),
    money: defaultMoney(todayKey, isoNow),
    trips: defaultTrips(),
    purchases: defaultPurchases(),
    milestones: defaultMilestones(isoNow),
    auth: defaultAuth(),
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
      journalStreak: parsed.journalStreak
        ? {
            ...parsed.journalStreak,
            doneToday: parsed.journalStreak.lastCheckedDate === todayKey,
          }
        : defaultJournalStreak(todayKey),
      noSugar: parsed.noSugar
        ? {
            ...parsed.noSugar,
            doneToday: parsed.noSugar.lastCheckedDate === todayKey,
          }
        : defaultNoSugarStreak(todayKey),
      applications: Array.isArray(parsed.applications)
        ? parsed.applications
        : defaultApplications(),
      birthdays: Array.isArray(parsed.birthdays) ? parsed.birthdays : defaultBirthdays(),
      moodLog: parsed.moodLog ?? defaultMoodLog(),
      money: parsed.money ?? defaultMoney(todayKey, isoNow),
      trips: Array.isArray(parsed.trips) ? parsed.trips : defaultTrips(),
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : defaultPurchases(),
      milestones: Array.isArray(parsed.milestones)
        ? parsed.milestones
        : defaultMilestones(isoNow),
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
