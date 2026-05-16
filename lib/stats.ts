import type { PoopLog } from './models';

export const STREAK_MILESTONES = [3, 7, 14, 30] as const;

function startOfLocalDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, days: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function dayKey(ms: number): string {
  return startOfLocalDay(new Date(ms)).toDateString();
}

/** Days (local midnight) that have at least one log */
export function dayKeysWithLogs(logs: PoopLog[]): Set<string> {
  const set = new Set<string>();
  for (const log of logs) {
    set.add(dayKey(log.occurredAt));
  }
  return set;
}

/**
 * Streak: consecutive local calendar days with ≥1 log, counting back from today
 * if logged today or yesterday only (haven’t missed a whole day yet).
 */
export function computeCurrentStreak(logs: PoopLog[], nowRef = new Date()): number {
  const keys = dayKeysWithLogs(logs);
  if (keys.size === 0) return 0;

  let cursor = startOfLocalDay(nowRef);
  let curKey = cursor.toDateString();

  if (!keys.has(curKey)) {
    cursor = addDays(cursor, -1);
    curKey = cursor.toDateString();
    if (!keys.has(curKey)) return 0;
  }

  let streak = 0;
  while (keys.has(curKey)) {
    streak++;
    cursor = addDays(cursor, -1);
    curKey = cursor.toDateString();
  }
  return streak;
}

/** Entries in inclusive rolling window of last `days` calendar days ending today (local). */
export function logsInRollingDays(logs: PoopLog[], days: number, nowRef = new Date()): PoopLog[] {
  const end = startOfLocalDay(nowRef);
  end.setHours(23, 59, 59, 999);
  const start = startOfLocalDay(nowRef);
  start.setDate(start.getDate() - (days - 1));

  const startMs = start.getTime();
  const endMs = end.getTime();
  return logs.filter((l) => l.occurredAt >= startMs && l.occurredAt <= endMs);
}

export function lastFlareLog(logs: PoopLog[]): PoopLog | null {
  const sorted = [...logs].sort((a, b) => b.occurredAt - a.occurredAt);
  return sorted.find((l) => l.flare) ?? null;
}

export function shouldCelebrateMilestone(streakBefore: number, streakAfter: number): number | null {
  if (streakAfter <= streakBefore) return null;
  for (const m of STREAK_MILESTONES) {
    if (streakBefore < m && streakAfter >= m) return m;
  }
  return null;
}
