// Todo:
// -> render central frosted glass or pixel timer card
//     -> top row of 5 tactile controls (play/pause, reset, mute, settings, PiP)
//     -> HTML5 2D Canvas circular Trion ring or oversized digits display
//     -> cycle tally strip with World Trigger icons and 3 mode tabs

import { m } from "framer-motion";
import type { PaletteTokens } from "../config/palettes";
import type { SceneMeta } from "../config/scenes";
import type { PomodoroSettings, TimerMode } from "../types/pomodoro";
import { MuteIcon, PauseIcon, PipIcon, PlayIcon, ResetIcon, SettingsIcon, VolumeIcon } from "./Icons";
import { getSurfaceClass } from "./ModalShell";
import { TactileButton } from "./TactileButton";
import { TallyIcon } from "./TallyIcon";
import { TimerRingCanvas } from "./TimerRingCanvas";

interface TimerCardProps {
  mode: TimerMode;
  isRunning: boolean;
  clockText: string;
  progress: number;
  cycleNumber: number;
  completedInCycle: number;
  justCompleted: boolean;
  isPipOpen: boolean;
  settings: PomodoroSettings;
  palette: PaletteTokens;
  scene: SceneMeta;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onTogglePip: () => void;
  onSelectMode: (mode: TimerMode) => void;
}

const MODE_TABS: readonly { id: TimerMode; label: string }[] = [
  { id: "pomodoro", label: "pomodoro" },
  { id: "shortBreak", label: "short break" },
  { id: "longBreak", label: "long break" },
];

// --- Central Pomodoro Timer Card ---

export function TimerCard({
  mode,
  isRunning,
  clockText,
  progress,
  cycleNumber,
  completedInCycle,
  justCompleted,
  isPipOpen,
  settings,
  palette,
  scene,
  canvasRef,
  onToggleRun,
  onReset,
  onToggleMute,
  onOpenSettings,
  onTogglePip,
  onSelectMode,
}: TimerCardProps) {
  const cardRadius = settings.skin === "pixel" ? "rounded-md" : "rounded-[26px]";
  const stripRadius = settings.skin === "pixel" ? "rounded-[4px]" : "rounded-xl";
  const stripBg =
    scene.tone === "dark"
      ? "bg-slate-900/65 border border-white/10"
      : "bg-white/80 border border-white/70";

  const tallySlots = Math.max(1, Math.min(8, settings.longBreakInterval));

  return (
    <m.section
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
      className={`relative z-20 flex w-[346px] max-w-[94vw] flex-col items-center px-5 py-6 sm:w-[372px] ${cardRadius} ${getSurfaceClass(settings.skin, scene.tone)}`}
      aria-label="Pomodoro timer"
    >
      {/* Top 5-button control bar */}
      <div className="mb-3 flex items-center justify-center gap-2.5">
        <TactileButton
          tone="accent"
          palette={palette}
          skin={settings.skin}
          sizeClass="h-10 w-10"
          aria-label={isRunning ? "Pause timer" : "Start timer"}
          title={isRunning ? "Pause (Space)" : "Start (Space)"}
          onClick={onToggleRun}
        >
          {isRunning ? <PauseIcon /> : <PlayIcon />}
        </TactileButton>

        <TactileButton
          tone="dark"
          palette={palette}
          skin={settings.skin}
          sizeClass="h-10 w-10"
          aria-label="Reset timer"
          title="Reset (R)"
          onClick={onReset}
        >
          <ResetIcon />
        </TactileButton>

        <TactileButton
          tone={settings.isMuted ? "accent" : "dark"}
          palette={palette}
          skin={settings.skin}
          sizeClass="h-10 w-10"
          aria-label={settings.isMuted ? "Unmute audio" : "Mute audio"}
          title={settings.isMuted ? "Unmute (M)" : "Mute (M)"}
          onClick={onToggleMute}
        >
          {settings.isMuted ? <MuteIcon /> : <VolumeIcon />}
        </TactileButton>

        <TactileButton
          tone="dark"
          palette={palette}
          skin={settings.skin}
          sizeClass="h-10 w-10"
          aria-label="Open settings"
          title="Settings"
          onClick={onOpenSettings}
        >
          <SettingsIcon />
        </TactileButton>

        <TactileButton
          tone={isPipOpen ? "accent" : "dark"}
          palette={palette}
          skin={settings.skin}
          sizeClass="h-10 w-10"
          aria-label="Float timer above other windows"
          title="Picture-in-Picture"
          onClick={onTogglePip}
        >
          <PipIcon />
        </TactileButton>
      </div>

      {/* HTML5 2D Canvas Ring + Pixel Yuma/Replica Mascot */}
      <TimerRingCanvas
        clockText={clockText}
        progress={progress}
        mode={mode}
        isRunning={isRunning}
        justCompleted={justCompleted}
        timerStyle={settings.timerStyle}
        mascot={settings.mascot}
        palette={palette}
        tone={scene.tone}
        lowPowerMode={settings.lowPowerMode}
        canvasRef={canvasRef}
      />

      {/* Cycle tally strip */}
      <div
        className={`mt-2 mb-4 flex w-full max-w-[268px] items-center justify-center gap-2.5 px-4 py-2 ${stripRadius} ${stripBg}`}
      >
        <span className="font-pixel text-xs tracking-wide opacity-80">
          cycle: <strong className="font-bold opacity-100">{cycleNumber}</strong>
        </span>
        <div className="flex items-center gap-1.5" aria-label={`Completed ${completedInCycle} of ${tallySlots}`}>
          {Array.from({ length: tallySlots }, (_, idx) => (
            <span
              key={idx}
              title={`Session ${idx + 1} / ${tallySlots}`}
              className="inline-flex"
            >
              <TallyIcon
                style={settings.tallyStyle}
                filled={idx < completedInCycle}
                accent={palette.accent}
              />
            </span>
          ))}
        </div>
      </div>

      {/* Mode switcher buttons */}
      <div className="grid w-full grid-cols-3 gap-2">
        {MODE_TABS.map((tab) => {
          const isActive = mode === tab.id;
          return (
            <TactileButton
              key={tab.id}
              tone={isActive ? "accent" : "muted"}
              palette={palette}
              skin={settings.skin}
              active={isActive}
              sizeClass="h-9 w-full"
              onClick={() => onSelectMode(tab.id)}
            >
              <span className="font-pixel text-[9px] tracking-tight whitespace-nowrap sm:text-[10.5px]">
                {tab.label}
              </span>
            </TactileButton>
          );
        })}
      </div>
    </m.section>
  );
}

// --- end of Central Pomodoro Timer Card ---
