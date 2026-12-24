import type { PlannerItem, RepeatRule } from '../types';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function endOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function quickChipDate(
  chip: 'one_hour' | 'aaj_shaam' | 'kal_subah' | 'is_weekend',
  now: Date = new Date(),
): Date {
  if (chip === 'one_hour') {
    return new Date(now.getTime() + 60 * 60 * 1000);
  }
  if (chip === 'aaj_shaam') {
    const evening = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0, 0, 0);
    if (evening.getTime() <= now.getTime()) {
      evening.setDate(evening.getDate() + 1);
    }
    return evening;
  }
  if (chip === 'kal_subah') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0, 0);
  }
  // Upcoming Saturday 10:00 AM
  const result = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0, 0);
  const daysUntilSat = (6 - result.getDay() + 7) % 7 || 7;
  result.setDate(result.getDate() + daysUntilSat);
  return result;
}

export function getNextOccurrence(currentDue: Date, repeatRule: RepeatRule): Date | null {
  if (repeatRule === 'none') return null;
  const next = new Date(currentDue.getTime());

  if (repeatRule === 'daily') {
    next.setDate(next.getDate() + 1);
    return next;
  }
  if (repeatRule === 'weekly') {
    next.setDate(next.getDate() + 7);
    return next;
  }
  if (repeatRule === 'weekdays') {
    do {
      next.setDate(next.getDate() + 1);
    } while (next.getDay() === 0 || next.getDay() === 6);
    return next;
  }
  if (repeatRule === 'weekends') {
    do {
      next.setDate(next.getDate() + 1);
    } while (next.getDay() !== 0 && next.getDay() !== 6);
    return next;
  }
  return null;
}

export function isWithinSleepHours(
  date: Date,
  sleepStartHour: number,
  sleepEndHour: number,
): boolean {
  const hour = date.getHours();
  if (sleepStartHour === sleepEndHour) return false;
  if (sleepStartHour < sleepEndHour) {
    return hour >= sleepStartHour && hour < sleepEndHour;
  }
  // Wraps past midnight (e.g. 23 -> 7)
  return hour >= sleepStartHour || hour < sleepEndHour;
}

export interface GroupedItems {
  overdue: PlannerItem[];
  today: PlannerItem[];
  upcoming: PlannerItem[];
}

export function groupItemsByBucket(items: PlannerItem[], now: Date = new Date()): GroupedItems {
  const todayStart = startOfLocalDay(now).getTime();
  const todayEnd = endOfLocalDay(now).getTime();

  const active = items
    .filter((i) => !i.deletedAt && i.status === 'active')
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  const overdue: PlannerItem[] = [];
  const today: PlannerItem[] = [];
  const upcoming: PlannerItem[] = [];

  for (const item of active) {
    const dueMs = new Date(item.dueAt).getTime();
    if (dueMs < now.getTime() && dueMs < todayEnd && dueMs < todayStart) {
      overdue.push(item);
    } else if (dueMs < now.getTime()) {
      overdue.push(item);
    } else if (dueMs <= todayEnd) {
      today.push(item);
    } else {
      upcoming.push(item);
    }
  }

  return { overdue, today, upcoming };
}

export function formatShortDue(iso: string, now: Date = new Date()): string {
  const due = new Date(iso);
  const dueDay = getLocalDateKey(due);
  const todayKey = getLocalDateKey(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = getLocalDateKey(tomorrow);

  const timeStr = due.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (dueDay === todayKey) return `Aaj, ${timeStr}`;
  if (dueDay === tomorrowKey) return `Kal, ${timeStr}`;

  const dateStr = due.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
  return `${dateStr}, ${timeStr}`;
}

export function toDateTimeLocalValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

/**
 * Formats running pace as M:SS /km from distance (km) and duration (minutes).
 */
export function formatPace(distanceKm: number, durationMinutes: number): string {
  if (!Number.isFinite(distanceKm) || !Number.isFinite(durationMinutes) || distanceKm <= 0 || durationMinutes <= 0) {
    return '--:-- /km';
  }
  const paceMin = durationMinutes / distanceKm;
  const mins = Math.floor(paceMin);
  const secs = Math.round((paceMin - mins) * 60);
  if (secs === 60) {
    return `${mins + 1}:00 /km`;
  }
  return `${mins}:${String(secs).padStart(2, '0')} /km`;
}

export function formatSpeedKmh(distanceKm: number, durationMinutes: number): string {
  if (distanceKm <= 0 || durationMinutes <= 0) return '0.0 km/h';
  const speed = distanceKm / (durationMinutes / 60);
  return `${speed.toFixed(1)} km/h`;
}

