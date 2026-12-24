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

export interface PlannerItem {
  id: string;
  type: ItemType;
  title: string;
  notes?: string;
  dueAt: string; // ISO string
  repeatRule: RepeatRule;
  priority: Priority;
  status: ItemStatus;
  important?: boolean;
  // Type-specific optional metadata
  location?: string; // events & functions
  registrationUrl?: string; // upcoming event registrations
  registrationFeeInr?: number;
  registrationDone?: boolean;
  linkedinStage?: LinkedInStage; // LinkedIn posting pipeline
  course?: string; // assignments
  dose?: string; // medicine
  daysOfWeek?: number[]; // 0 (Sun) .. 6 (Sat)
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
  bottleSizeL: number; // default 1.0 L bottle
  dailyGoalL: number; // e.g. 3.0 L (3 bottles)
  intervalMinutes: number;
  startHour: number;
  endHour: number;
  todayLiters: number; // tracked in liters (0.5 increments)
  lastUpdatedDate: string; // YYYY-MM-DD
}

export interface FitnessState {
  todaySteps: number;
  stepGoal: number;
  lastStepsDate: string; // YYYY-MM-DD
  runs: RunLog[];
}

export interface RunLog {
  id: string;
  date: string; // ISO string
  distanceKm: number;
  durationMinutes: number;
  notes?: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: JournalMood;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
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

export interface PlanKaroData {
  version: number;
  items: PlannerItem[];
  completions: CompletionRecord[];
  captures: CaptureItem[];
  water: WaterSettings;
  fitness: FitnessState;
  journal: JournalEntry[];
  settings: AppSettings;
}

export type TabKey =
  | 'aaj'
  | 'calendar'
  | 'events'
  | 'linkedin'
  | 'routine'
  | 'journal'
  | 'inbox'
  | 'settings';
