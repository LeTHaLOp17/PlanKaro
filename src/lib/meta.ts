import type { ItemType, LinkedInStage } from '../types';

export interface TypeMeta {
  label: string;
  hinglish: string;
  emoji: string;
  badgeClass: string;
}

export const ITEM_TYPE_META: Record<ItemType, TypeMeta> = {
  task: {
    label: 'Task',
    hinglish: 'Kaam',
    emoji: '✅',
    badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  },
  event: {
    label: 'Event / Function',
    hinglish: 'Event / Function',
    emoji: '🎉',
    badgeClass: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  },
  registration: {
    label: 'Registration',
    hinglish: 'Registration',
    emoji: '🎟️',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  linkedin: {
    label: 'LinkedIn Post',
    hinglish: 'LinkedIn Post',
    emoji: '💼',
    badgeClass: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  },
  workout: {
    label: 'Workout',
    hinglish: 'Workout',
    emoji: '🏋️',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  medicine: {
    label: 'Medicine',
    hinglish: 'Dawai',
    emoji: '💊',
    badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
  water: {
    label: 'Water',
    hinglish: 'Paani',
    emoji: '💧',
    badgeClass: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
  },
  assignment: {
    label: 'Assignment',
    hinglish: 'Assignment',
    emoji: '📚',
    badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
};

export const LINKEDIN_STAGE_META: Record<
  LinkedInStage,
  { label: string; colorClass: string }
> = {
  idea: {
    label: 'Idea',
    colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  draft: {
    label: 'Draft',
    colorClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  scheduled: {
    label: 'Scheduled',
    colorClass: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  },
  posted: {
    label: 'Posted',
    colorClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
};

export const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
