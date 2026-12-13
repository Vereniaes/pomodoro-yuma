// Todo:
// -> map the 6 world trigger video backgrounds from storage/
//     -> pair each scene with location, time-of-day, lighting tone, and poster path
//     -> resolve automatic scene sync per timer phase

import type { SceneId, SceneTone, TimerMode } from "../types/pomodoro";

// --- Scene Catalog ---

export interface SceneMeta {
  id: SceneId;
  location: "Border HQ" | "Tamakoma Branch";
  locationKey: "border" | "tamakoma";
  timeOfDay: "Day" | "Sunset" | "Night";
  label: string;
  videoSrc: string;
  posterSrc: string;
  tone: SceneTone;
  particleHex: number;
}

export const SCENES: readonly SceneMeta[] = [
  {
    id: "tamakoma-day",
    location: "Tamakoma Branch",
    locationKey: "tamakoma",
    timeOfDay: "Day",
    label: "Tamakoma - Day",
    videoSrc: "/media/Editing_building_image_with_clouds_d63f2d67_1080p.mp4",
    posterSrc: "/posters/tamakoma-day.jpg",
    tone: "light",
    particleHex: 0x38bdf8,
  },
  {
    id: "tamakoma-sunset",
    location: "Tamakoma Branch",
    locationKey: "tamakoma",
    timeOfDay: "Sunset",
    label: "Tamakoma - Sunset",
    videoSrc: "/media/Editing_building_image_with_clouds_36580b3c_1080p.mp4",
    posterSrc: "/posters/tamakoma-sunset.jpg",
    tone: "sunset",
    particleHex: 0xfb923c,
  },
  {
    id: "tamakoma-night",
    location: "Tamakoma Branch",
    locationKey: "tamakoma",
    timeOfDay: "Night",
    label: "Tamakoma - Night",
    videoSrc: "/media/Editing_building_image_with_clouds_6b285708_1080p.mp4",
    posterSrc: "/posters/tamakoma-night.jpg",
    tone: "dark",
    particleHex: 0xa855f7,
  },
  {
    id: "border-day",
    location: "Border HQ",
    locationKey: "border",
    timeOfDay: "Day",
    label: "Border HQ - Day",
    videoSrc: "/media/Clouds_moving_during_daytime_ebb39d0b_1080p.mp4",
    posterSrc: "/posters/border-day.jpg",
    tone: "light",
    particleHex: 0x22d3ee,
  },
  {
    id: "border-sunset",
    location: "Border HQ",
    locationKey: "border",
    timeOfDay: "Sunset",
    label: "Border HQ - Sunset",
    videoSrc: "/media/Clouds_moving_during_daytime_ef39967d_1080p.mp4",
    posterSrc: "/posters/border-sunset.jpg",
    tone: "sunset",
    particleHex: 0xf97316,
  },
  {
    id: "border-night",
    location: "Border HQ",
    locationKey: "border",
    timeOfDay: "Night",
    label: "Border HQ - Night",
    videoSrc: "/media/Clouds_moving_during_daytime_f6ef2cb1_1080p.mp4",
    posterSrc: "/posters/border-night.jpg",
    tone: "dark",
    particleHex: 0xef4444,
  },
] as const;

export const SCENE_MAP: Record<SceneId, SceneMeta> = SCENES.reduce(
  (acc, scene) => {
    acc[scene.id] = scene;
    return acc;
  },
  {} as Record<SceneId, SceneMeta>,
);

// --- end of Scene Catalog ---

// --- Scene Helpers ---

// Purpose : Keep user's selected location while shifting Day/Sunset/Night by timer phase
// Input   : baseSceneId (SceneId), mode (TimerMode), autoSync (boolean)
// Output  : active SceneMeta
export function resolveActiveScene(
  baseSceneId: SceneId,
  mode: TimerMode,
  autoSync: boolean,
): SceneMeta {
  const base = SCENE_MAP[baseSceneId] ?? SCENES[0];
  if (!autoSync) return base;

  const phaseTime =
    mode === "pomodoro" ? "day" : mode === "shortBreak" ? "sunset" : "night";
  const syncedId = `${base.locationKey}-${phaseTime}` as SceneId;
  return SCENE_MAP[syncedId] ?? base;
}

// --- end of Scene Helpers ---
