// Todo:
// -> define core typescript contracts for pomodoro yuma
//     -> timer modes, states, and worker messages
//     -> settings, themes, scenes, audio, tasks, and statistics

// --- Core Timer Types ---

export type TimerMode = "pomodoro" | "shortBreak" | "longBreak";

export type TimerStyle = "ring" | "digits";

export type UiSkin = "classic" | "pixel";

export type MascotVariant = "yuma-tamakoma" | "yuma-black-trigger" | "replica-solo";

export type TallyStyle = "trion-cube" | "replica" | "trigger-ring" | "border-star";

export type PaletteId = "tamakoma" | "black-trigger" | "replica" | "trion" | "sunset";

export type SceneId =
  | "border-day"
  | "border-sunset"
  | "border-night"
  | "tamakoma-day"
  | "tamakoma-sunset"
  | "tamakoma-night";

export type SceneTone = "light" | "sunset" | "dark";

export type AlarmSoundId =
  | "trion-alert"
  | "clean-alert"
  | "clock-alarm"
  | "mellow-alert"
  | "casio-alarm"
  | "hazard-warning";

export type FocusTickId = "none" | "clock" | "pocket-watch" | "trion-pulse";

export type AmbientChannelId = "lofi" | "rain" | "storm" | "cafe" | "campfire" | "wind" | "whiteNoise";

export type PanelId = "audio" | "tasks" | "stats" | "settings" | null;

// --- end of Core Timer Types ---

// --- Worker Messages ---

export type TimerWorkerCommand =
  | { type: "START"; durationMs: number }
  | { type: "PAUSE" }
  | { type: "RESET"; durationMs: number }
  | { type: "SYNC" };

export type TimerWorkerEvent =
  | { type: "TICK"; remainingMs: number }
  | { type: "COMPLETE" };

// --- end of Worker Messages ---

// --- Persisted State Models ---

export interface PomodoroSettings {
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartPomodoro: boolean;
  autoStartBreak: boolean;
  notificationsEnabled: boolean;
  skin: UiSkin;
  timerStyle: TimerStyle;
  palette: PaletteId;
  mascot: MascotVariant;
  tallyStyle: TallyStyle;
  sceneId: SceneId;
  autoSyncScene: boolean;
  lowPowerMode: boolean;
  show3DParticles: boolean;
  alarmSound: AlarmSoundId;
  alarmVolume: number;
  focusTick: FocusTickId;
  isMuted: boolean;
}

export interface MissionProject {
  id: string;
  name: string;
  createdAt: number;
}

export interface MissionTask {
  id: string;
  title: string;
  estimatedCycles: number;
  completedCycles: number;
  done: boolean;
  projectId: string | null;
  notes: string;
  createdAt: number;
}

export interface TaskDraft {
  title: string;
  estimatedCycles: number;
  projectId: string | null;
  notes: string;
}

export interface DailyFocusRecord {
  dateKey: string;
  minutes: number;
  sessions: number;
}

export interface FocusStats {
  totalSessions: number;
  totalMinutes: number;
  daily: Record<string, DailyFocusRecord>;
}

export type AmbientVolumes = Record<AmbientChannelId, number>;

// --- end of Persisted State Models ---
