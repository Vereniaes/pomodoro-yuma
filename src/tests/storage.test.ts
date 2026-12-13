// Todo:
// -> verify statistics recording, streak computation, and 7-day focus chart aggregation

import { describe, expect, it } from "vitest";
import {
  computeFocusStreak,
  EMPTY_STATS,
  getLastSevenDays,
  recordFocusSession,
  toLocalDateKey,
} from "../lib/storage";

describe("Focus Statistics Aggregation", () => {
  it("accumulates daily and total focus sessions immutably", () => {
    const day = new Date(2026, 11, 14, 10, 0, 0);
    const s1 = recordFocusSession(EMPTY_STATS, 25, day);
    const s2 = recordFocusSession(s1, 25, day);
    const key = toLocalDateKey(day);

    expect(s2.totalSessions).toBe(2);
    expect(s2.totalMinutes).toBe(50);
    expect(s2.daily[key]).toEqual({ dateKey: key, minutes: 50, sessions: 2 });
  });

  it("computes consecutive multi-day streak ending today or yesterday", () => {
    const day1 = new Date(2026, 11, 12);
    const day2 = new Date(2026, 11, 13);
    const day3 = new Date(2026, 11, 14);

    let stats = recordFocusSession(EMPTY_STATS, 25, day1);
    stats = recordFocusSession(stats, 25, day2);
    expect(computeFocusStreak(stats, day3)).toBe(2);

    stats = recordFocusSession(stats, 25, day3);
    expect(computeFocusStreak(stats, day3)).toBe(3);
  });

  it("returns exactly 7 chronological day points for chart rendering", () => {
    const today = new Date(2026, 11, 14);
    const stats = recordFocusSession(EMPTY_STATS, 40, today);
    const series = getLastSevenDays(stats, today);

    expect(series).toHaveLength(7);
    expect(series[6].minutes).toBe(40);
    expect(series[6].dateKey).toBe("2026-12-14");
  });
});
