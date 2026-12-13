// Todo:
// -> verify pure timer formatting, progress calculation, and cycle transition rules

import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../config/palettes";
import { resolveActiveScene } from "../config/scenes";
import { computeProgress, formatClock, getModeDurationMs, resolveNextPhase } from "../lib/timerLogic";

describe("Pomodoro Timer Logic", () => {
  it("formats countdown milliseconds with ceil rounding so 00:01 remains visible until zero", () => {
    expect(formatClock(25 * 60 * 1000)).toBe("25:00");
    expect(formatClock(61_000)).toBe("01:01");
    expect(formatClock(150)).toBe("00:01");
    expect(formatClock(0)).toBe("00:00");
  });

  it("clamps elapsed progress ratio cleanly within [0, 1]", () => {
    expect(computeProgress(1000, 1000)).toBe(0);
    expect(computeProgress(500, 1000)).toBe(0.5);
    expect(computeProgress(0, 1000)).toBe(1);
    expect(computeProgress(-200, 1000)).toBe(1);
  });

  it("computes positive mode durations from settings", () => {
    const custom = { ...DEFAULT_SETTINGS, pomodoroMinutes: 30, shortBreakMinutes: 7, longBreakMinutes: 20 };
    expect(getModeDurationMs("pomodoro", custom)).toBe(30 * 60 * 1000);
    expect(getModeDurationMs("shortBreak", custom)).toBe(7 * 60 * 1000);
    expect(getModeDurationMs("longBreak", custom)).toBe(20 * 60 * 1000);
  });

  it("transitions to shortBreak before interval and longBreak on the final cycle session", () => {
    const first = resolveNextPhase("pomodoro", 0, 1, DEFAULT_SETTINGS);
    expect(first.nextMode).toBe("shortBreak");
    expect(first.nextCompletedInCycle).toBe(1);
    expect(first.nextCycleNumber).toBe(1);

    const fourth = resolveNextPhase("pomodoro", 3, 1, DEFAULT_SETTINGS);
    expect(fourth.nextMode).toBe("longBreak");
    expect(fourth.nextCompletedInCycle).toBe(4);
    expect(fourth.nextCycleNumber).toBe(1);

    const afterLong = resolveNextPhase("longBreak", 4, 1, DEFAULT_SETTINGS);
    expect(afterLong.nextMode).toBe("pomodoro");
    expect(afterLong.nextCompletedInCycle).toBe(0);
    expect(afterLong.nextCycleNumber).toBe(2);
  });

  it("syncs Day, Sunset, and Night scene variants while preserving selected World Trigger location", () => {
    expect(resolveActiveScene("border-night", "pomodoro", true).id).toBe("border-day");
    expect(resolveActiveScene("border-night", "shortBreak", true).id).toBe("border-sunset");
    expect(resolveActiveScene("border-night", "longBreak", true).id).toBe("border-night");
    expect(resolveActiveScene("tamakoma-sunset", "pomodoro", false).id).toBe("tamakoma-sunset");
  });
});
