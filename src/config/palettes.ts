// Todo:
// -> define world trigger color palettes and application default settings
//     -> map primary, shadow, ring gradient, and glow colors per palette
//     -> define default durations, audio volumes, and preset labels

import type {
  AlarmSoundId,
  AmbientChannelId,
  AmbientVolumes,
  FocusTickId,
  MascotVariant,
  PaletteId,
  PomodoroSettings,
  TallyStyle,
} from "../types/pomodoro";

// --- Palette Definitions ---

export interface PaletteTokens {
  id: PaletteId;
  label: string;
  accent: string;
  accentDark: string;
  accentGlow: string;
  ringStart: string;
  ringEnd: string;
  particleHex: number;
}

export const PALETTES: Record<PaletteId, PaletteTokens> = {
  tamakoma: {
    id: "tamakoma",
    label: "Tamakoma Teal",
    accent: "#1e889b",
    accentDark: "#125765",
    accentGlow: "rgba(30, 136, 155, 0.45)",
    ringStart: "#38bdf8",
    ringEnd: "#1e889b",
    particleHex: 0x38bdf8,
  },
  "black-trigger": {
    id: "black-trigger",
    label: "Black Trigger",
    accent: "#dc2638",
    accentDark: "#8f1422",
    accentGlow: "rgba(220, 38, 56, 0.45)",
    ringStart: "#ff4d5e",
    ringEnd: "#b91c2c",
    particleHex: 0xff3b4e,
  },
  replica: {
    id: "replica",
    label: "Replica Violet",
    accent: "#8b5cf6",
    accentDark: "#5b21b6",
    accentGlow: "rgba(139, 92, 246, 0.45)",
    ringStart: "#c084fc",
    ringEnd: "#7c3aed",
    particleHex: 0xa855f7,
  },
  trion: {
    id: "trion",
    label: "Trion Cyan",
    accent: "#0ea5e9",
    accentDark: "#0369a1",
    accentGlow: "rgba(14, 165, 233, 0.45)",
    ringStart: "#67e8f9",
    ringEnd: "#0284c7",
    particleHex: 0x22d3ee,
  },
  sunset: {
    id: "sunset",
    label: "Mikado Dusk",
    accent: "#ea6a2c",
    accentDark: "#9a3f15",
    accentGlow: "rgba(234, 106, 44, 0.45)",
    ringStart: "#fb923c",
    ringEnd: "#d95620",
    particleHex: 0xfb923c,
  },
};

export const PALETTE_LIST: readonly PaletteTokens[] = Object.values(PALETTES);

// --- end of Palette Definitions ---

// --- Option Catalogs ---

export const MASCOT_OPTIONS: readonly { id: MascotVariant; label: string; note: string }[] = [
  { id: "yuma-tamakoma", label: "Yuma - Tamakoma", note: "Teal uniform + Replica" },
  { id: "yuma-black-trigger", label: "Yuma - Black Trigger", note: "Obsidian armor + Replica" },
  { id: "replica-solo", label: "Replica Unit", note: "Autonomous Trion scout" },
];

export const TALLY_OPTIONS: readonly { id: TallyStyle; label: string }[] = [
  { id: "trion-cube", label: "Trion Cube" },
  { id: "replica", label: "Replica" },
  { id: "trigger-ring", label: "Black Ring" },
  { id: "border-star", label: "Border Emblem" },
];

export const ALARM_OPTIONS: readonly { id: AlarmSoundId; label: string }[] = [
  { id: "trion-alert", label: "Trion Chime" },
  { id: "clean-alert", label: "Clean Alert" },
  { id: "clock-alarm", label: "Clock Alarm" },
  { id: "mellow-alert", label: "Mellow Alert" },
  { id: "casio-alarm", label: "Casio Beep" },
  { id: "hazard-warning", label: "Border Alert" },
];

export const TICK_OPTIONS: readonly { id: FocusTickId; label: string }[] = [
  { id: "none", label: "None" },
  { id: "clock", label: "Clock Tick" },
  { id: "pocket-watch", label: "Pocket Watch" },
  { id: "trion-pulse", label: "Trion Pulse" },
];

export const AMBIENT_CHANNELS: readonly { id: AmbientChannelId; label: string; desc: string }[] = [
  { id: "lofi", label: "Tamakoma Lo-Fi", desc: "Soft procedural study chords" },
  { id: "rain", label: "Mikado Rain", desc: "Warm rainfall texture" },
  { id: "storm", label: "Gate Storm", desc: "Distant thunder rumble" },
  { id: "cafe", label: "Branch Lounge", desc: "Low ambient room murmur" },
  { id: "campfire", label: "Hearth Crackle", desc: "Cozy fireplace crackle" },
  { id: "wind", label: "Bay Breeze", desc: "Tamakoma bay wind" },
  { id: "whiteNoise", label: "Trion Hum", desc: "Balanced focus noise" },
];

// --- end of Option Catalogs ---

// --- Default Configurations ---

export const DEFAULT_SETTINGS: PomodoroSettings = {
  pomodoroMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartPomodoro: false,
  autoStartBreak: false,
  notificationsEnabled: false,
  skin: "classic",
  timerStyle: "ring",
  palette: "tamakoma",
  mascot: "yuma-tamakoma",
  tallyStyle: "trion-cube",
  sceneId: "tamakoma-day",
  autoSyncScene: false,
  lowPowerMode: false,
  show3DParticles: true,
  alarmSound: "trion-alert",
  alarmVolume: 0.65,
  focusTick: "none",
  isMuted: false,
};

export const DEFAULT_AMBIENT_VOLUMES: AmbientVolumes = {
  lofi: 0,
  rain: 0,
  storm: 0,
  cafe: 0,
  campfire: 0,
  wind: 0,
  whiteNoise: 0,
};

// --- end of Default Configurations ---
