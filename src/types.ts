export type ItemType =
  | 'task'
  | 'event'
  | 'registration'
  | 'linkedin'
  | 'workout'
  | 'medicine'
  | 'water'
  | 'assignment';

export type Priority = 'low' | 'medium' | 'high';
export type ItemStatus = 'active' | 'done' | 'skipped' | 'archived';
export type RepeatRule = 'none' | 'daily' | 'weekdays' | 'weekends' | 'weekly';
export type CompletionAction = 'done' | 'skipped' | 'snoozed';

export type LinkedInStage = 'idea' | 'draft' | 'scheduled' | 'posted';
export type JournalMood = 'great' | 'good' | 'okay' | 'low' | 'stressed';

export type ExpenseCategory =
  | 'food'
  | 'travel'
  | 'shopping'
  | 'bills'
  | 'health'
  | 'fun'
  | 'study'
  | 'other';

export type PackingCategory = 'essentials' | 'clothes' | 'tech' | 'health' | 'toiletries';

export interface PlannerStep {
  id: string;
  text: string;
  done: boolean;
}

export interface PlannerItem {
  id: string;
  type: ItemType;
  title: string;
  notes?: string;
  steps?: PlannerStep[];
  dueAt: string;
  repeatRule: RepeatRule;
  priority: Priority;
  status: ItemStatus;
  important?: boolean;
  location?: string;
  registrationUrl?: string;
  registrationFeeInr?: number;
  registrationDone?: boolean;
  linkedinStage?: LinkedInStage;
  course?: string;
  dose?: string;
  daysOfWeek?: number[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface CompletionRecord {
  id: string;
  itemId: string;
  scheduledFor: string;
  action: CompletionAction;
  actedAt: string;
}

export interface CaptureItem {
  id: string;
  source: 'manual' | 'telegram' | 'reel' | 'voice';
  text: string;
  url?: string;
  note?: string;
  suggestedType?: ItemType;
  suggestedDueAt?: string | null;
  status: 'inbox' | 'saved' | 'discarded';
  createdAt: string;
}

export interface WaterSettings {
  bottleSizeL: number;
  dailyGoalL: number;
  intervalMinutes: number;
  startHour: number;
  endHour: number;
  todayLiters: number;
  lastUpdatedDate: string;
}

export interface FitnessState {
  todaySteps: number;
  stepGoal: number;
  lastStepsDate: string;
  runs: RunLog[];
}

export interface RunLog {
  id: string;
  date: string;
  distanceKm: number;
  durationMinutes: number;
  notes?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  mood: JournalMood;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  amountInr: number; // stored cleanly as INR number; SQL uses integer paise
  category: ExpenseCategory;
  note: string;
  createdAt: string;
}

export interface MoneyState {
  monthlyBudgetInr: number;
  savingsGoalName: string;
  savingsGoalInr: number;
  savingsCurrentInr: number;
  expenses: Expense[];
}

export interface PackingItem {
  id: string;
  label: string;
  category: PackingCategory;
  packed: boolean;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;
  budgetInr: number;
  packing: PackingItem[];
}

export interface PurchaseItem {
  id: string;
  title: string;
  category: string;
  estimatedPriceInr: number;
  priority: 'need' | 'want';
  bought: boolean;
  note?: string;
}

export interface AppSettings {
  sleepStartHour: number;
  sleepEndHour: number;
  telegramConnected: boolean;
  telegramHandle: string;
  followUpIntervalMinutes: number;
  maxFollowUps: number;
  theme: 'system' | 'light' | 'dark';
}

export type MilestoneCategory = 'fitness' | 'career' | 'study' | 'money' | 'travel' | 'personal';

export interface MilestoneStep {
  id: string;
  label: string;
  done: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  category: MilestoneCategory;
  targetDate: string; // YYYY-MM-DD
  note?: string;
  steps: MilestoneStep[];
  createdAt: string;
}

export interface StreakTracker {
  doneToday: boolean;
  lastCheckedDate: string; // YYYY-MM-DD
  streak: number;
  bestStreak: number;
  week: boolean[]; // Mon..Sun
}

export type ApplicationKind = 'job' | 'event' | 'hackathon' | 'scholarship' | 'other';
export type ApplicationStatus = 'applied' | 'followup_due' | 'interview' | 'offer' | 'closed';

export interface ApplicationEntry {
  id: string;
  title: string;
  org: string;
  kind: ApplicationKind;
  status: ApplicationStatus;
  appliedDate: string; // YYYY-MM-DD
  followUpDate: string; // YYYY-MM-DD
  deadlineDate?: string; // YYYY-MM-DD
  url?: string;
  notes?: string;
}

export interface AuthState {
  signedIn: boolean;
  name: string;
  displayName?: string;
  email: string;
}

export interface BirthdayEntry {
  id: string;
  name: string;
  relation: string;
  date: string; // MM-DD
}

export interface PlanKaroData {
  version: number;
  items: PlannerItem[];
  completions: CompletionRecord[];
  captures: CaptureItem[];
  water: WaterSettings;
  fitness: FitnessState;
  journal: JournalEntry[];
  journalStreak: StreakTracker;
  noSugar: StreakTracker;
  applications: ApplicationEntry[];
  birthdays: BirthdayEntry[];
  moodLog: Record<string, JournalMood>;
  money: MoneyState;
  trips: Trip[];
  purchases: PurchaseItem[];
  milestones: Milestone[];
  auth: AuthState;
  settings: AppSettings;
}

export type TabKey =
  | 'aaj'
  | 'calendar'
  | 'plans'
  | 'events'
  | 'routine'
  | 'money'
  | 'trips'
  | 'family'
  | 'milestones'
  | 'journal'
  | 'heatmap'
  | 'inbox'
  | 'reminders'
  | 'settings';
