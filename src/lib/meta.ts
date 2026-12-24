import {
  BookOpen,
  CalendarHeart,
  CheckSquare,
  Droplets,
  Dumbbell,
  Linkedin,
  Pill,
  Ticket,
  type LucideIcon,
} from 'lucide-react';
import type { ItemType, LinkedInStage } from '../types';

export interface TypeMeta {
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  badgeClass: string;
  dotClass: string;
  iconColorClass: string;
}

export const ITEM_TYPE_META: Record<ItemType, TypeMeta> = {
  task: {
    label: 'Task',
    shortLabel: 'Task',
    icon: CheckSquare,
    badgeClass:
      'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800/80 dark:text-slate-200 dark:ring-slate-700',
    dotClass: 'bg-slate-500',
    iconColorClass: 'text-slate-600 dark:text-slate-300',
  },
  event: {
    label: 'Event / Function',
    shortLabel: 'Event',
    icon: CalendarHeart,
    badgeClass:
      'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800/60',
    dotClass: 'bg-violet-500',
    iconColorClass: 'text-violet-600 dark:text-violet-400',
  },
  registration: {
    label: 'Registration',
    shortLabel: 'Reg',
    icon: Ticket,
    badgeClass:
      'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60',
    dotClass: 'bg-amber-500',
    iconColorClass: 'text-amber-600 dark:text-amber-400',
  },
  linkedin: {
    label: 'LinkedIn Post',
    shortLabel: 'LinkedIn',
    icon: Linkedin,
    badgeClass:
      'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/60',
    dotClass: 'bg-sky-500',
    iconColorClass: 'text-sky-600 dark:text-sky-400',
  },
  workout: {
    label: 'Workout',
    shortLabel: 'Workout',
    icon: Dumbbell,
    badgeClass:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60',
    dotClass: 'bg-emerald-500',
    iconColorClass: 'text-emerald-600 dark:text-emerald-400',
  },
  medicine: {
    label: 'Medicine',
    shortLabel: 'Dawai',
    icon: Pill,
    badgeClass:
      'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
    dotClass: 'bg-rose-500',
    iconColorClass: 'text-rose-600 dark:text-rose-400',
  },
  water: {
    label: 'Water',
    shortLabel: 'Water',
    icon: Droplets,
    badgeClass:
      'bg-cyan-50 text-cyan-700 ring-1 ring-inset ring-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:ring-cyan-800/60',
    dotClass: 'bg-cyan-500',
    iconColorClass: 'text-cyan-600 dark:text-cyan-400',
  },
  assignment: {
    label: 'Assignment',
    shortLabel: 'Study',
    icon: BookOpen,
    badgeClass:
      'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800/60',
    dotClass: 'bg-indigo-500',
    iconColorClass: 'text-indigo-600 dark:text-indigo-400',
  },
};

export const LINKEDIN_STAGE_META: Record<
  LinkedInStage,
  { label: string; colorClass: string; accentBorder: string; dotClass: string }
> = {
  idea: {
    label: 'Idea',
    colorClass:
      'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700',
    accentBorder: 'border-t-slate-400',
    dotClass: 'bg-slate-400',
  },
  draft: {
    label: 'Draft',
    colorClass:
      'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60',
    accentBorder: 'border-t-amber-500',
    dotClass: 'bg-amber-500',
  },
  scheduled: {
    label: 'Scheduled',
    colorClass:
      'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800/60',
    accentBorder: 'border-t-indigo-500',
    dotClass: 'bg-indigo-500',
  },
  posted: {
    label: 'Posted',
    colorClass:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60',
    accentBorder: 'border-t-emerald-500',
    dotClass: 'bg-emerald-500',
  },
};

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
