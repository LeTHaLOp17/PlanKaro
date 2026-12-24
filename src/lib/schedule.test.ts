import { describe, expect, it } from 'vitest';
import {
  formatPace,
  formatSpeedKmh,
  getLocalDateKey,
  getNextOccurrence,
  groupItemsByBucket,
  isWithinSleepHours,
  quickChipDate,
} from './schedule';
import type { PlannerItem } from '../types';

function makeItem(partial: Partial<PlannerItem> & { id: string; dueAt: string }): PlannerItem {
  return {
    type: 'task',
    title: partial.id,
    repeatRule: 'none',
    priority: 'medium',
    status: 'active',
    createdAt: partial.dueAt,
    updatedAt: partial.dueAt,
    ...partial,
  };
}

describe('quickChipDate', () => {
  it('adds 1 hour for one_hour chip', () => {
    const now = new Date(2026, 11, 24, 14, 30, 0);
    const next = quickChipDate('one_hour', now);
    expect(next.getHours()).toBe(15);
    expect(next.getMinutes()).toBe(30);
  });

  it('schedules aaj_shaam for 6 PM today when before 6 PM', () => {
    const now = new Date(2026, 11, 24, 14, 0, 0);
    const next = quickChipDate('aaj_shaam', now);
    expect(getLocalDateKey(next)).toBe('2026-12-24');
    expect(next.getHours()).toBe(18);
  });

  it('schedules aaj_shaam for tomorrow when already past 6 PM', () => {
    const now = new Date(2026, 11, 24, 20, 0, 0);
    const next = quickChipDate('aaj_shaam', now);
    expect(getLocalDateKey(next)).toBe('2026-12-25');
    expect(next.getHours()).toBe(18);
  });

  it('schedules kal_subah for 9 AM next day', () => {
    const now = new Date(2026, 11, 24, 20, 0, 0);
    const next = quickChipDate('kal_subah', now);
    expect(getLocalDateKey(next)).toBe('2026-12-25');
    expect(next.getHours()).toBe(9);
  });
});

describe('getNextOccurrence', () => {
  it('returns null for none', () => {
    expect(getNextOccurrence(new Date(2026, 11, 24, 9, 0), 'none')).toBeNull();
  });

  it('skips weekend for weekdays repeat rule', () => {
    // Friday Dec 25, 2026 -> Monday Dec 28, 2026
    const friday = new Date(2026, 11, 25, 9, 0);
    const next = getNextOccurrence(friday, 'weekdays');
    expect(next?.getDay()).toBe(1);
    expect(next?.getDate()).toBe(28);
  });

  it('jumps to weekend for weekends repeat rule', () => {
    // Thursday Dec 24, 2026 -> Saturday Dec 26, 2026
    const thu = new Date(2026, 11, 24, 10, 0);
    const next = getNextOccurrence(thu, 'weekends');
    expect(next?.getDay()).toBe(6);
    expect(next?.getDate()).toBe(26);
  });
});

describe('isWithinSleepHours', () => {
  it('handles overnight wrap (23 -> 7)', () => {
    expect(isWithinSleepHours(new Date(2026, 11, 24, 23, 30), 23, 7)).toBe(true);
    expect(isWithinSleepHours(new Date(2026, 11, 25, 2, 0), 23, 7)).toBe(true);
    expect(isWithinSleepHours(new Date(2026, 11, 25, 7, 0), 23, 7)).toBe(false);
    expect(isWithinSleepHours(new Date(2026, 11, 25, 14, 0), 23, 7)).toBe(false);
  });
});

describe('groupItemsByBucket', () => {
  it('groups overdue, today, and upcoming items cleanly', () => {
    const now = new Date(2026, 11, 24, 12, 0, 0);
    const items: PlannerItem[] = [
      makeItem({ id: 'past', dueAt: new Date(2026, 11, 24, 9, 0, 0).toISOString() }),
      makeItem({ id: 'today', dueAt: new Date(2026, 11, 24, 18, 0, 0).toISOString() }),
      makeItem({ id: 'upcoming', dueAt: new Date(2026, 11, 26, 10, 0, 0).toISOString() }),
      makeItem({
        id: 'done',
        dueAt: new Date(2026, 11, 24, 8, 0, 0).toISOString(),
        status: 'done',
      }),
    ];

    const grouped = groupItemsByBucket(items, now);
    expect(grouped.overdue.map((i) => i.id)).toEqual(['past']);
    expect(grouped.today.map((i) => i.id)).toEqual(['today']);
    expect(grouped.upcoming.map((i) => i.id)).toEqual(['upcoming']);
  });
});

describe('formatPace and formatSpeedKmh', () => {
  it('computes running pace in M:SS /km', () => {
    expect(formatPace(5, 25)).toBe('5:00 /km');
    expect(formatPace(5, 28.5)).toBe('5:42 /km');
    expect(formatPace(0, 20)).toBe('--:-- /km');
  });

  it('computes average speed in km/h', () => {
    expect(formatSpeedKmh(5, 30)).toBe('10.0 km/h');
    expect(formatSpeedKmh(0, 10)).toBe('0.0 km/h');
  });
});
