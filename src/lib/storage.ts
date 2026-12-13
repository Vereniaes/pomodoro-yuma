// Todo:
// -> manage versioned localStorage persistence and statistics helpers
//     -> safe JSON read/write guarded against private mode or quota errors
//     -> compute daily keys, streak counts, and 7-day focus series

import type { FocusStats } from "../types/pomodoro";

const STORAGE_VERSION = "v1";

// --- Safe LocalStorage IO ---

export function buildStorageKey(name: string): string {
  return `pomo-yuma:${STORAGE_VERSION}:${name}`;
}

export function readStoredJson<T>(name: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(buildStorageKey(name));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(fallback)) {
      return (Array.isArray(parsed) ? parsed : fallback) as T;
    }
    if (fallback !== null && typeof fallback === "object") {
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        return fallback;
      }
      return { ...fallback, ...(parsed as Record<string, unknown>) };
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStoredJson<T>(name: string, value: T): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(buildStorageKey(name), JSON.stringify(value));
  } catch {
    // Ignore storage quota or incognito restrictions silently
  }
}

// --- end of Safe LocalStorage IO ---

// --- Statistics Aggregation ---

export const EMPTY_STATS: FocusStats = {
  totalSessions: 0,
  totalMinutes: 0,
  daily: {},
};

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Purpose : Record one completed focus session into immutable FocusStats snapshot
// Input   : stats (FocusStats), minutes (number), now (Date)
// Output  : updated FocusStats
export function recordFocusSession(
  stats: FocusStats,
  minutes: number,
  now: Date = new Date(),
): FocusStats {
  const safeMinutes = Math.max(1, Math.round(minutes));
  const dateKey = toLocalDateKey(now);
  const existing = stats.daily[dateKey] ?? { dateKey, minutes: 0, sessions: 0 };

  return {
    totalSessions: stats.totalSessions + 1,
    totalMinutes: stats.totalMinutes + safeMinutes,
    daily: {
      ...stats.daily,
      [dateKey]: {
        dateKey,
        minutes: existing.minutes + safeMinutes,
        sessions: existing.sessions + 1,
      },
    },
  };
}

// Purpose : Calculate consecutive active days ending today or yesterday
// Input   : stats (FocusStats), today (Date)
// Output  : streak count in days
export function computeFocusStreak(stats: FocusStats, today: Date = new Date()): number {
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = toLocalDateKey(cursor);
  const hasToday = (stats.daily[todayKey]?.sessions ?? 0) > 0;

  if (!hasToday) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (true) {
    const key = toLocalDateKey(cursor);
    if ((stats.daily[key]?.sessions ?? 0) <= 0) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface DayChartPoint {
  dateKey: string;
  weekday: string;
  minutes: number;
  sessions: number;
}

export function getLastSevenDays(stats: FocusStats, today: Date = new Date()): DayChartPoint[] {
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const points: DayChartPoint[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = toLocalDateKey(d);
    const rec = stats.daily[key];
    points.push({
      dateKey: key,
      weekday: weekdays[d.getDay()],
      minutes: rec?.minutes ?? 0,
      sessions: rec?.sessions ?? 0,
    });
  }
  return points;
}

// --- end of Statistics Aggregation ---
