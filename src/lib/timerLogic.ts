// Todo:
// -> provide pure deterministic timer and cycle calculation helpers
//     -> format countdown clock strings
//     -> compute mode durations and progress ratio
//     -> determine next phase and cycle increment rules

import type { PomodoroSettings, TimerMode } from "../types/pomodoro";

// --- Duration & Formatting ---

export function getModeDurationMs(mode: TimerMode, settings: PomodoroSettings): number {
  const minutes =
    mode === "pomodoro"
      ? settings.pomodoroMinutes
      : mode === "shortBreak"
        ? settings.shortBreakMinutes
        : settings.longBreakMinutes;
  return Math.max(1, Math.round(minutes)) * 60 * 1000;
}

// Purpose : Format milliseconds into MM:SS using ceil so final second stays visible until 0
// Input   : remainingMs (number)
// Output  : string like "25:00" or "00:05"
export function formatClock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

// Purpose : Compute normalized elapsed progress in [0, 1]
// Input   : remainingMs (number), totalMs (number)
// Output  : number clamped between 0 and 1
export function computeProgress(remainingMs: number, totalMs: number): number {
  if (totalMs <= 0) return 0;
  const elapsed = totalMs - remainingMs;
  return Math.min(1, Math.max(0, elapsed / totalMs));
}

// --- end of Duration & Formatting ---

// --- Cycle State Transitions ---

export interface PhaseTransitionResult {
  nextMode: TimerMode;
  nextCompletedInCycle: number;
  nextCycleNumber: number;
  shouldAutoStart: boolean;
}

// Purpose : Resolve next Pomodoro phase after a timer reaches zero
// Input   : currentMode, completedInCycle, cycleNumber, settings
// Output  : PhaseTransitionResult
// Why/Note: Every `longBreakInterval` focus sessions triggers a long break; finishing a long break starts the next cycle
export function resolveNextPhase(
  currentMode: TimerMode,
  completedInCycle: number,
  cycleNumber: number,
  settings: PomodoroSettings,
): PhaseTransitionResult {
  const interval = Math.max(1, settings.longBreakInterval);

  if (currentMode === "pomodoro") {
    const updatedCompleted = completedInCycle + 1;
    const reachedLongBreak = updatedCompleted >= interval;
    return {
      nextMode: reachedLongBreak ? "longBreak" : "shortBreak",
      nextCompletedInCycle: updatedCompleted,
      nextCycleNumber: cycleNumber,
      shouldAutoStart: settings.autoStartBreak,
    };
  }

  if (currentMode === "longBreak") {
    return {
      nextMode: "pomodoro",
      nextCompletedInCycle: 0,
      nextCycleNumber: cycleNumber + 1,
      shouldAutoStart: settings.autoStartPomodoro,
    };
  }

  return {
    nextMode: "pomodoro",
    nextCompletedInCycle: completedInCycle,
    nextCycleNumber: cycleNumber,
    shouldAutoStart: settings.autoStartPomodoro,
  };
}

export function getModeLabel(mode: TimerMode): string {
  if (mode === "pomodoro") return "pomodoro";
  if (mode === "shortBreak") return "short break";
  return "long break";
}

// --- end of Cycle State Transitions ---
