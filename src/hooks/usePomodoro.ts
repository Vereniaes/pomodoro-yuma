// Todo:
// -> orchestrate pomodoro timer worker, cycle transitions, notifications, and tick audio
//     -> maintain accurate remainingMs via dedicated web worker
//     -> trigger celebration pulse, alarm chime, and stats callback on phase finish
//     -> sync document title and visibility resync

import { useCallback, useEffect, useRef, useState } from "react";
import { audioEngine } from "../lib/audioEngine";
import {
  computeProgress,
  formatClock,
  getModeDurationMs,
  getModeLabel,
  resolveNextPhase,
} from "../lib/timerLogic";
import type { PomodoroSettings, TimerMode, TimerWorkerCommand, TimerWorkerEvent } from "../types/pomodoro";

// --- Pomodoro Worker Hook ---

export interface UsePomodoroOptions {
  settings: PomodoroSettings;
  onFocusComplete: (minutesCompleted: number) => void;
}

export function usePomodoro({ settings, onFocusComplete }: UsePomodoroOptions) {
  const [mode, setMode] = useState<TimerMode>("pomodoro");
  const [isRunning, setIsRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(() => getModeDurationMs("pomodoro", settings));
  const [cycleNumber, setCycleNumber] = useState(1);
  const [completedInCycle, setCompletedInCycle] = useState(0);
  const [justCompleted, setJustCompleted] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const settingsRef = useRef(settings);
  const modeRef = useRef(mode);
  const completedRef = useRef(completedInCycle);
  const cycleRef = useRef(cycleNumber);
  const onFocusCompleteRef = useRef(onFocusComplete);
  const lastWholeSecRef = useRef(-1);

  settingsRef.current = settings;
  modeRef.current = mode;
  completedRef.current = completedInCycle;
  cycleRef.current = cycleNumber;
  onFocusCompleteRef.current = onFocusComplete;

  const postWorker = useCallback((cmd: TimerWorkerCommand) => {
    workerRef.current?.postMessage(cmd);
  }, []);

  // Purpose : Mount worker once and process ticks / phase completion cleanly without stale closures
  useEffect(function initTimerWorker() {
    const worker = new Worker(new URL("../workers/timer.worker.ts", import.meta.url), {
      type: "module",
    });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<TimerWorkerEvent>) => {
      const msg = event.data;
      if (msg.type === "TICK") {
        setRemainingMs(msg.remainingMs);
        const sec = Math.ceil(msg.remainingMs / 1000);
        if (sec !== lastWholeSecRef.current && sec > 0) {
          lastWholeSecRef.current = sec;
          if (modeRef.current === "pomodoro") {
            audioEngine.playTick(settingsRef.current.focusTick);
          }
        }
        return;
      }

      if (msg.type === "COMPLETE") {
        const curSettings = settingsRef.current;
        const finishedMode = modeRef.current;

        audioEngine.playAlarm(curSettings.alarmSound, curSettings.alarmVolume);

        if (finishedMode === "pomodoro") {
          onFocusCompleteRef.current(curSettings.pomodoroMinutes);
          setJustCompleted(true);
          setTimeout(() => setJustCompleted(false), 5500);
        }

        if (
          curSettings.notificationsEnabled &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          new Notification("pomo yuma", {
            body:
              finishedMode === "pomodoro"
                ? "Focus session complete. Time for a break."
                : "Break finished. Ready for the next Trion cycle.",
          });
        }

        const transition = resolveNextPhase(
          finishedMode,
          completedRef.current,
          cycleRef.current,
          curSettings,
        );
        const nextDurationMs = getModeDurationMs(transition.nextMode, curSettings);

        setMode(transition.nextMode);
        setCompletedInCycle(transition.nextCompletedInCycle);
        setCycleNumber(transition.nextCycleNumber);
        setRemainingMs(nextDurationMs);
        setIsRunning(transition.shouldAutoStart);

        if (transition.shouldAutoStart) {
          worker.postMessage({ type: "START", durationMs: nextDurationMs } satisfies TimerWorkerCommand);
        } else {
          worker.postMessage({ type: "RESET", durationMs: nextDurationMs } satisfies TimerWorkerCommand);
        }
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        worker.postMessage({ type: "SYNC" } satisfies TimerWorkerCommand);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return function disposeTimerWorker() {
      document.removeEventListener("visibilitychange", handleVisibility);
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  // Update remaining duration when duration settings change while paused
  useEffect(
    function syncDurationWhenIdle() {
      if (isRunning) return;
      const targetMs = getModeDurationMs(mode, settings);
      setRemainingMs(targetMs);
      postWorker({ type: "RESET", durationMs: targetMs });
    },
    [
      settings.pomodoroMinutes,
      settings.shortBreakMinutes,
      settings.longBreakMinutes,
      mode,
      isRunning,
      postWorker,
    ],
  );

  // Sync browser tab title
  useEffect(
    function syncDocumentTitle() {
      const clock = formatClock(remainingMs);
      const label = getModeLabel(mode);
      document.title = `${clock} - ${label} | pomo yuma`;
    },
    [remainingMs, mode],
  );

  const toggleRun = useCallback(() => {
    setJustCompleted(false);
    setIsRunning((running) => {
      if (running) {
        postWorker({ type: "PAUSE" });
        return false;
      }
      const startMs = remainingMs > 0 ? remainingMs : getModeDurationMs(mode, settingsRef.current);
      postWorker({ type: "START", durationMs: startMs });
      return true;
    });
  }, [mode, postWorker, remainingMs]);

  const resetTimer = useCallback(() => {
    const durationMs = getModeDurationMs(mode, settingsRef.current);
    setIsRunning(false);
    setJustCompleted(false);
    setRemainingMs(durationMs);
    postWorker({ type: "RESET", durationMs });
  }, [mode, postWorker]);

  const selectMode = useCallback(
    (nextMode: TimerMode) => {
      const durationMs = getModeDurationMs(nextMode, settingsRef.current);
      setMode(nextMode);
      setIsRunning(false);
      setJustCompleted(false);
      setRemainingMs(durationMs);
      postWorker({ type: "RESET", durationMs });
    },
    [postWorker],
  );

  const totalMs = getModeDurationMs(mode, settings);
  const progress = computeProgress(remainingMs, totalMs);
  const clockText = formatClock(remainingMs);

  return {
    mode,
    isRunning,
    remainingMs,
    totalMs,
    progress,
    clockText,
    cycleNumber,
    completedInCycle,
    justCompleted,
    toggleRun,
    resetTimer,
    selectMode,
  };
}

// --- end of Pomodoro Worker Hook ---
