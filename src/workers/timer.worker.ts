// Todo:
// -> run drift-free countdown timer inside dedicated web worker
//     -> compute remaining time via monotonic Date.now delta
//     -> emit high-frequency ticks while running and COMPLETE at zero

import type { TimerWorkerCommand, TimerWorkerEvent } from "../types/pomodoro";

let endTimeMs = 0;
let remainingMs = 25 * 60 * 1000;
let isRunning = false;
let intervalId: ReturnType<typeof setInterval> | null = null;

// --- Worker Loop ---

function post(event: TimerWorkerEvent): void {
  self.postMessage(event);
}

function clearTicker(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

// Purpose : Recompute remaining milliseconds from target end timestamp to eliminate background throttling drift
// Input   : none (reads worker state)
// Output  : posts TICK or COMPLETE message
function tick(): void {
  if (!isRunning) return;
  const left = Math.max(0, endTimeMs - Date.now());
  remainingMs = left;

  if (left <= 0) {
    isRunning = false;
    clearTicker();
    post({ type: "TICK", remainingMs: 0 });
    post({ type: "COMPLETE" });
    return;
  }

  post({ type: "TICK", remainingMs: left });
}

self.onmessage = (event: MessageEvent<TimerWorkerCommand>) => {
  const msg = event.data;

  if (msg.type === "START") {
    remainingMs = Math.max(0, msg.durationMs);
    endTimeMs = Date.now() + remainingMs;
    isRunning = true;
    clearTicker();
    tick();
    intervalId = setInterval(tick, 200);
    return;
  }

  if (msg.type === "PAUSE") {
    if (isRunning) {
      remainingMs = Math.max(0, endTimeMs - Date.now());
    }
    isRunning = false;
    clearTicker();
    post({ type: "TICK", remainingMs });
    return;
  }

  if (msg.type === "RESET") {
    isRunning = false;
    clearTicker();
    remainingMs = Math.max(0, msg.durationMs);
    post({ type: "TICK", remainingMs });
    return;
  }

  if (msg.type === "SYNC") {
    if (isRunning) {
      tick();
    } else {
      post({ type: "TICK", remainingMs });
    }
  }
};

// --- end of Worker Loop ---
