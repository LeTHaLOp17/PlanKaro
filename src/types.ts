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

export interface PlannerItem {
  id: string;
  type: ItemType;
  title: string;
  notes?: string;
  dueAt: string; // ISO string
  repeatRule: RepeatRule;
  priority: Priority;
  status: ItemStatus;
  important?: boolean; // triggers follow-up nudges until reply/done
  // Type-specific optional metadata
  location?: string; // for events & functions
  registrationUrl?: string; // for upcoming event registrations
  registrationFeeInr?: number; // 0 for free
  registrationDone?: boolean;
  linkedinStage?: LinkedInStage; // for LinkedIn posting pipeline
  dose?: string; // for medicine
  daysOfWeek?: number[]; // 0 (Sun) .. 6 (Sat)
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface CompletionRecord {
  id: string;
  itemId: string;
  scheduledFor: string; // ISO date or timestamp key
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
  dailyGoal: number;
  intervalMinutes: number;
  startHour: number; // 0-23
  endHour: number; // 0-23
  todayCount: number;
  lastUpdatedDate: string; // YYYY-MM-DD in device timezone
}

export interface AppSettings {
  sleepStartHour: number; // e.g. 23
  sleepEndHour: number; // e.g. 7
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
  settings: AppSettings;
}

export type TabKey =
  | 'aaj'
  | 'calendar'
  | 'events'
  | 'linkedin'
  | 'routine'
  | 'inbox'
  | 'settings';
