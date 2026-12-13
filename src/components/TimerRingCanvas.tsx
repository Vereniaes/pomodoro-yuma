// Todo:
// -> render primary pomodoro visual centerpiece on crisp HTML5 2D Canvas
//     -> ring mode: circular progress track with glowing gradient and orbiting pixel Yuma + Replica
//     -> digits mode: oversized pixel numerals with linear progress bar and animated mascot
//     -> expose canvas element ref for Picture-in-Picture MediaStream capture

import { useEffect, useRef } from "react";
import type { PaletteTokens } from "../config/palettes";
import { drawWorldTriggerMascot, type MascotState } from "../lib/pixelSprites";
import type { MascotVariant, SceneTone, TimerMode, TimerStyle } from "../types/pomodoro";

interface TimerRingCanvasProps {
  clockText: string;
  progress: number;
  mode: TimerMode;
  isRunning: boolean;
  justCompleted: boolean;
  timerStyle: TimerStyle;
  mascot: MascotVariant;
  palette: PaletteTokens;
  tone: SceneTone;
  lowPowerMode: boolean;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

const LOGICAL_SIZE = 280;

// --- Canvas Timer & Mascot Renderer ---

export function TimerRingCanvas({
  clockText,
  progress,
  mode,
  isRunning,
  justCompleted,
  timerStyle,
  mascot,
  palette,
  tone,
  lowPowerMode,
  canvasRef,
}: TimerRingCanvasProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = canvasRef ?? internalRef;
  const redrawRef = useRef<(() => void) | null>(null);

  const stateRef = useRef({
    clockText,
    progress,
    mode,
    isRunning,
    justCompleted,
    timerStyle,
    mascot,
    palette,
    tone,
  });

  stateRef.current = {
    clockText,
    progress,
    mode,
    isRunning,
    justCompleted,
    timerStyle,
    mascot,
    palette,
    tone,
  };

  useEffect(
    function runCanvasRenderer() {
      const canvas = targetRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = LOGICAL_SIZE * dpr;
      canvas.height = LOGICAL_SIZE * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      let rafId = 0;
      const startEpoch = performance.now();

      const drawFrame = (nowMs: number) => {
        const s = stateRef.current;
        const elapsedSec = (nowMs - startEpoch) / 1000;
        const cx = LOGICAL_SIZE / 2;
        const cy = LOGICAL_SIZE / 2;

        ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

        const mascotState: MascotState = s.justCompleted
          ? "celebrate"
          : s.mode !== "pomodoro"
            ? "rest"
            : s.isRunning
              ? "run"
              : "idle";

        const isDark = s.tone === "dark";
        const digitColor = isDark ? "#f8fafc" : "#1e293b";
        const subTextColor = isDark ? "rgba(226, 232, 240, 0.72)" : "rgba(30, 41, 59, 0.65)";

        if (s.timerStyle === "ring") {
          const radius = 104;
          const strokeWidth = 22;
          const startAngle = -Math.PI / 2;
          const endAngle = startAngle + Math.PI * 2 * s.progress;

          // Base track ring (avoid shadowBlur on low-alpha strokes for consistent GPU compositing)
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "#252f45" : "rgba(255, 255, 255, 0.92)";
          ctx.lineWidth = strokeWidth;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, radius + strokeWidth / 2, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.22)" : "rgba(15, 23, 42, 0.1)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();

          // Active Trion progress arc
          if (s.progress > 0.002) {
            const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
            grad.addColorStop(0, s.palette.ringStart);
            grad.addColorStop(1, s.palette.ringEnd);

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, radius, startAngle, endAngle);
            ctx.strokeStyle = grad;
            ctx.lineWidth = strokeWidth;
            ctx.lineCap = "round";
            ctx.shadowColor = s.palette.accentGlow;
            ctx.shadowBlur = 14;
            ctx.stroke();
            ctx.restore();
          }

          // Subtle pixel tick marks inside ring for tactical Border aesthetic
          ctx.save();
          for (let i = 0; i < 12; i += 1) {
            const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const innerR = radius - strokeWidth / 2 - 7;
            const outerR = radius - strokeWidth / 2 - 3;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
            ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
            ctx.strokeStyle = isDark ? "rgba(226, 232, 240, 0.24)" : "rgba(30, 41, 59, 0.2)";
            ctx.lineWidth = i % 3 === 0 ? 2 : 1;
            ctx.stroke();
          }
          ctx.restore();

          // Mascot positioned along the circular ring track
          const mascotAngle = startAngle + Math.PI * 2 * s.progress;
          const mx = cx + Math.cos(mascotAngle) * radius;
          const my = cy + Math.sin(mascotAngle) * radius;
          // Face clockwise tangent (flip when traveling right-to-left along bottom half)
          const flipX = Math.sin(mascotAngle) > 0.15;

          drawWorldTriggerMascot(ctx, s.mascot, mascotState, mx, my - 3, 2.25, elapsedSec, flipX);

          // Centered countdown clock
          ctx.save();
          ctx.fillStyle = digitColor;
          ctx.font = '400 38px "Silkscreen", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(s.clockText, cx, cy + 2);

          if (s.justCompleted) {
            ctx.fillStyle = s.palette.ringStart;
            ctx.font = '400 11px "Silkscreen", monospace';
            ctx.fillText("FIGHTING!", cx, cy + 34);
          } else {
            ctx.fillStyle = subTextColor;
            ctx.font = '400 10px "Silkscreen", monospace';
            ctx.fillText(
              s.mode === "pomodoro"
                ? s.isRunning
                  ? "TRIGGER ON"
                  : "STANDBY"
                : "RECHARGE",
              cx,
              cy + 34,
            );
          }
          ctx.restore();
        } else {
          // Digits mode: oversized numerals + linear Trion bar with pixel runner
          ctx.save();
          ctx.fillStyle = digitColor;
          ctx.font = '400 54px "Silkscreen", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(s.clockText, cx, cy - 22);

          ctx.fillStyle = subTextColor;
          ctx.font = '400 11px "Silkscreen", monospace';
          ctx.fillText(
            s.justCompleted
              ? "CYCLE COMPLETE - FIGHTING!"
              : s.mode === "pomodoro"
                ? "TAMAKOMA-2 FOCUS"
                : "TRION RECHARGE",
            cx,
            cy + 18,
          );
          ctx.restore();

          const barX = 24;
          const barY = cy + 62;
          const barW = LOGICAL_SIZE - 48;
          const barH = 14;

          ctx.save();
          ctx.fillStyle = isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(255, 255, 255, 0.85)";
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, barH, 7);
          ctx.fill();

          const fillW = Math.max(barH, barW * s.progress);
          const grad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
          grad.addColorStop(0, s.palette.ringStart);
          grad.addColorStop(1, s.palette.ringEnd);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(barX, barY, Math.min(barW, s.progress > 0 ? fillW : 0), barH, 7);
          ctx.fill();
          ctx.restore();

          const runnerX = barX + Math.max(18, Math.min(barW - 18, barW * s.progress));
          drawWorldTriggerMascot(ctx, s.mascot, mascotState, runnerX, barY - 22, 2.3, elapsedSec, false);
        }
      };

      const triggerStaticDraw = () => drawFrame(performance.now());
      redrawRef.current = triggerStaticDraw;

      const loop = (nowMs: number) => {
        if (!document.hidden) {
          drawFrame(nowMs);
        }
        if (!lowPowerMode) {
          rafId = requestAnimationFrame(loop);
        }
      };

      if (lowPowerMode) {
        triggerStaticDraw();
      } else {
        rafId = requestAnimationFrame(loop);
      }

      const handleVis = () => {
        if (!document.hidden) triggerStaticDraw();
      };
      document.addEventListener("visibilitychange", handleVis);
      void document.fonts?.ready.then(triggerStaticDraw);

      return function stopCanvasRenderer() {
        cancelAnimationFrame(rafId);
        redrawRef.current = null;
        document.removeEventListener("visibilitychange", handleVis);
      };
    },
    [targetRef, lowPowerMode],
  );

  // Trigger single-frame static redraw in low-power mode when display props change
  useEffect(
    function redrawOnLowPowerPropChange() {
      if (lowPowerMode) {
        redrawRef.current?.();
      }
    },
    [
      lowPowerMode,
      clockText,
      progress,
      mode,
      isRunning,
      justCompleted,
      timerStyle,
      mascot,
      palette.id,
      tone,
    ],
  );

  return (
    <div className="relative mx-auto flex items-center justify-center">
      <canvas
        ref={targetRef}
        style={{ width: LOGICAL_SIZE, height: LOGICAL_SIZE }}
        className="pixel-crisp block select-none"
        aria-label={`Timer ${clockText}`}
      />
    </div>
  );
}

// --- end of Canvas Timer & Mascot Renderer ---
