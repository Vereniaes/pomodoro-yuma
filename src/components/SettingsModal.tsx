// Todo:
// -> render tabbed settings modal (Timer, Appearance, Scenes, Audio)
//     -> configure durations, auto-start, notifications, skins, palettes, mascots, tally icons, scenes, and chimes

import { useState } from "react";
import {
  ALARM_OPTIONS,
  MASCOT_OPTIONS,
  PALETTE_LIST,
  TALLY_OPTIONS,
  TICK_OPTIONS,
  type PaletteTokens,
} from "../config/palettes";
import { SCENES } from "../config/scenes";
import { audioEngine } from "../lib/audioEngine";
import type { PomodoroSettings, SceneTone } from "../types/pomodoro";
import { ModalShell } from "./ModalShell";
import { TallyIcon } from "./TallyIcon";

type SettingsTab = "timer" | "appearance" | "scenes" | "audio";

interface SettingsModalProps {
  open: boolean;
  settings: PomodoroSettings;
  palette: PaletteTokens;
  tone: SceneTone;
  onUpdate: (patch: Partial<PomodoroSettings>) => void;
  onClose: () => void;
}

// --- Settings Modal Component ---

export function SettingsModal({
  open,
  settings,
  palette,
  tone,
  onUpdate,
  onClose,
}: SettingsModalProps) {
  const [tab, setTab] = useState<SettingsTab>("timer");

  const handleToggleNotifications = async (checked: boolean) => {
    if (checked && typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        const perm = await Notification.requestPermission();
        onUpdate({ notificationsEnabled: perm === "granted" });
        return;
      } catch {
        onUpdate({ notificationsEnabled: false });
        return;
      }
    }
    onUpdate({ notificationsEnabled: checked });
  };

  const clampMinutes = (raw: string, fallback: number, max = 120) => {
    const num = Math.round(Number(raw));
    if (!Number.isFinite(num)) return fallback;
    return Math.max(1, Math.min(max, num));
  };

  return (
    <ModalShell
      open={open}
      title="Trigger Settings"
      subtitle="Customize durations, theme, scenes, and alerts"
      skin={settings.skin}
      tone={tone}
      maxWidthClass="max-w-xl"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Tab selector */}
        <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-current/8 p-1">
          {(["timer", "appearance", "scenes", "audio"] as const).map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className="cursor-pointer rounded-lg py-1.5 font-pixel text-[10px] uppercase transition-colors sm:text-[11px]"
                style={{
                  backgroundColor: active ? palette.accent : "transparent",
                  color: active ? "#ffffff" : "inherit",
                }}
              >
                {t}
              </button>
            );
          })}
        </div>

        {/* Timer Tab */}
        {tab === "timer" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: "pomodoroMinutes" as const, label: "Pomodoro (m)", val: settings.pomodoroMinutes },
                { key: "shortBreakMinutes" as const, label: "Short Break (m)", val: settings.shortBreakMinutes },
                { key: "longBreakMinutes" as const, label: "Long Break (m)", val: settings.longBreakMinutes },
              ].map((field) => (
                <label key={field.key} className="block space-y-1.5">
                  <span className="block text-[11px] font-semibold opacity-75">{field.label}</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={field.val}
                    onChange={(e) => onUpdate({ [field.key]: clampMinutes(e.target.value, field.val) })}
                    className="w-full rounded-xl border border-current/15 bg-current/6 px-3 py-2 font-mono text-sm font-bold outline-none focus:border-cyan-400"
                  />
                </label>
              ))}
            </div>

            <label className="flex items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5 text-sm">
              <span>Cycles before Long Break</span>
              <input
                type="number"
                min={1}
                max={8}
                value={settings.longBreakInterval}
                onChange={(e) =>
                  onUpdate({ longBreakInterval: clampMinutes(e.target.value, settings.longBreakInterval, 8) })
                }
                className="w-16 rounded-lg border border-current/15 bg-current/8 px-2 py-1 text-center font-mono font-bold outline-none"
              />
            </label>

            <div className="space-y-2 text-sm">
              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5">
                <span>Auto-start Breaks</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreak}
                  onChange={(e) => onUpdate({ autoStartBreak: e.target.checked })}
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5">
                <span>Auto-start Pomodoros</span>
                <input
                  type="checkbox"
                  checked={settings.autoStartPomodoro}
                  onChange={(e) => onUpdate({ autoStartPomodoro: e.target.checked })}
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5">
                <span>Browser Session Notifications</span>
                <input
                  type="checkbox"
                  checked={settings.notificationsEnabled}
                  onChange={(e) => void handleToggleNotifications(e.target.checked)}
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>
            </div>
          </div>
        ) : null}

        {/* Appearance Tab */}
        {tab === "appearance" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold opacity-75">UI Skin</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["classic", "pixel"] as const).map((skinId) => (
                    <button
                      key={skinId}
                      type="button"
                      onClick={() => onUpdate({ skin: skinId })}
                      className="cursor-pointer rounded-xl border py-2 font-pixel text-[11px] uppercase"
                      style={{
                        borderColor: settings.skin === skinId ? palette.accent : "rgba(148,163,184,0.25)",
                        backgroundColor: settings.skin === skinId ? palette.accent : "transparent",
                        color: settings.skin === skinId ? "#fff" : "inherit",
                      }}
                    >
                      {skinId}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold opacity-75">Timer Style</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["ring", "digits"] as const).map((styleId) => (
                    <button
                      key={styleId}
                      type="button"
                      onClick={() => onUpdate({ timerStyle: styleId })}
                      className="cursor-pointer rounded-xl border py-2 font-pixel text-[11px] uppercase"
                      style={{
                        borderColor: settings.timerStyle === styleId ? palette.accent : "rgba(148,163,184,0.25)",
                        backgroundColor: settings.timerStyle === styleId ? palette.accent : "transparent",
                        color: settings.timerStyle === styleId ? "#fff" : "inherit",
                      }}
                    >
                      {styleId}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold opacity-75">Trigger Palette</span>
              <div className="grid grid-cols-5 gap-2">
                {PALETTE_LIST.map((p) => {
                  const selected = settings.palette === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onUpdate({ palette: p.id })}
                      title={p.label}
                      className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-current/15 bg-current/6 p-2 transition-transform active:scale-95"
                      style={{
                        outline: selected ? `2px solid ${p.accent}` : "none",
                      }}
                    >
                      <span className="h-5 w-5 rounded-full" style={{ backgroundColor: p.accent }} />
                      <span className="truncate text-[10px] font-medium">{p.label.split(" ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold opacity-75">Mascot Unit</span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {MASCOT_OPTIONS.map((opt) => {
                  const selected = settings.mascot === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdate({ mascot: opt.id })}
                      className="cursor-pointer rounded-xl border px-3 py-2 text-left transition-colors"
                      style={{
                        borderColor: selected ? palette.accent : "rgba(148,163,184,0.25)",
                        backgroundColor: selected ? "rgba(56,189,248,0.12)" : "transparent",
                      }}
                    >
                      <div className="font-pixel text-[10px]">{opt.label}</div>
                      <div className="mt-0.5 text-[11px] opacity-65">{opt.note}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold opacity-75">Cycle Tally Icon</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TALLY_OPTIONS.map((opt) => {
                  const selected = settings.tallyStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdate({ tallyStyle: opt.id })}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold"
                      style={{
                        borderColor: selected ? palette.accent : "rgba(148,163,184,0.25)",
                        backgroundColor: selected ? "rgba(56,189,248,0.12)" : "transparent",
                      }}
                    >
                      <TallyIcon style={opt.id} filled accent={palette.accent} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5">
                <span>3D Trion Particles (Three.js)</span>
                <input
                  type="checkbox"
                  checked={settings.show3DParticles}
                  onChange={(e) => onUpdate({ show3DParticles: e.target.checked })}
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5">
                <span>Low-Power Static Scene</span>
                <input
                  type="checkbox"
                  checked={settings.lowPowerMode}
                  onChange={(e) => onUpdate({ lowPowerMode: e.target.checked })}
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>
            </div>
          </div>
        ) : null}

        {/* Scenes Tab */}
        {tab === "scenes" ? (
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-current/6 px-3.5 py-2.5 text-sm">
              <span>Auto-sync Time of Day with Timer Phase</span>
              <input
                type="checkbox"
                checked={settings.autoSyncScene}
                onChange={(e) => onUpdate({ autoSyncScene: e.target.checked })}
                className="h-4 w-4 accent-cyan-500"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {SCENES.map((s) => {
                const selected = settings.sceneId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onUpdate({ sceneId: s.id })}
                    className="group relative h-24 cursor-pointer overflow-hidden rounded-xl text-left"
                    style={{
                      outline: selected ? `2.5px solid ${palette.accent}` : "1px solid rgba(148,163,184,0.25)",
                      outlineOffset: selected ? "2px" : "0px",
                    }}
                  >
                    <img
                      src={s.posterSrc}
                      alt={s.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                    <div className="absolute inset-x-2.5 bottom-2">
                      <div className="font-pixel text-[10px] text-white">{s.location}</div>
                      <div className="text-[11px] text-slate-200/85">{s.timeOfDay}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Audio Tab */}
        {tab === "audio" ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold opacity-75">Alarm Chime</span>
                <button
                  type="button"
                  onClick={() => audioEngine.playAlarm(settings.alarmSound, settings.alarmVolume)}
                  className="cursor-pointer rounded-lg px-2.5 py-1 font-pixel text-[10px] text-white"
                  style={{ backgroundColor: palette.accent }}
                >
                  TEST CHIME
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ALARM_OPTIONS.map((opt) => {
                  const selected = settings.alarmSound === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onUpdate({ alarmSound: opt.id });
                        audioEngine.playAlarm(opt.id, settings.alarmVolume);
                      }}
                      className="cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold"
                      style={{
                        borderColor: selected ? palette.accent : "rgba(148,163,184,0.25)",
                        backgroundColor: selected ? "rgba(56,189,248,0.12)" : "transparent",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-current/6 px-3.5 py-2.5">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-semibold">Alarm Volume</span>
                <span className="font-mono">{Math.round(settings.alarmVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(settings.alarmVolume * 100)}
                onChange={(e) => onUpdate({ alarmVolume: Number(e.target.value) / 100 })}
                className="h-2 w-full cursor-pointer"
                style={{ accentColor: palette.accent }}
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold opacity-75">Focus Tick Rhythm</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TICK_OPTIONS.map((opt) => {
                  const selected = settings.focusTick === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onUpdate({ focusTick: opt.id });
                        audioEngine.playTick(opt.id);
                      }}
                      className="cursor-pointer rounded-xl border px-2 py-2 text-xs font-semibold"
                      style={{
                        borderColor: selected ? palette.accent : "rgba(148,163,184,0.25)",
                        backgroundColor: selected ? "rgba(56,189,248,0.12)" : "transparent",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ModalShell>
  );
}

// --- end of Settings Modal Component ---
