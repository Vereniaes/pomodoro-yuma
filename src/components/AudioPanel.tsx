// Todo:
// -> provide procedural Lo-Fi and ambient soundscape mixer modal
//     -> per-channel volume sliders for 7 Web Audio channels
//     -> quick soundscape presets and silence reset

import { AMBIENT_CHANNELS, DEFAULT_AMBIENT_VOLUMES, type PaletteTokens } from "../config/palettes";
import type { AmbientChannelId, AmbientVolumes, SceneTone, UiSkin } from "../types/pomodoro";
import { ModalShell } from "./ModalShell";

interface AudioPanelProps {
  open: boolean;
  volumes: AmbientVolumes;
  isMuted: boolean;
  skin: UiSkin;
  tone: SceneTone;
  palette: PaletteTokens;
  onChangeVolumes: (next: AmbientVolumes) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

const PRESETS: readonly { label: string; values: Partial<AmbientVolumes> }[] = [
  { label: "Study Lo-Fi", values: { lofi: 0.55, rain: 0.25 } },
  { label: "Tamakoma Night", values: { rain: 0.45, wind: 0.25, campfire: 0.2 } },
  { label: "Trion Deep Focus", values: { whiteNoise: 0.35, storm: 0.25 } },
  { label: "Silence", values: {} },
];

// --- Ambient Soundscape Mixer ---

export function AudioPanel({
  open,
  volumes,
  isMuted,
  skin,
  tone,
  palette,
  onChangeVolumes,
  onToggleMute,
  onClose,
}: AudioPanelProps) {
  const setChannel = (id: AmbientChannelId, val: number) => {
    onChangeVolumes({ ...volumes, [id]: val });
  };

  const applyPreset = (values: Partial<AmbientVolumes>) => {
    onChangeVolumes({ ...DEFAULT_AMBIENT_VOLUMES, ...values });
  };

  return (
    <ModalShell
      open={open}
      title="Soundscape Mixer"
      subtitle="Procedural Web Audio - zero buffering"
      skin={skin}
      tone={tone}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.values)}
                className="cursor-pointer rounded-lg border border-current/15 bg-current/6 px-2.5 py-1 text-xs font-semibold transition-transform hover:bg-current/12 active:scale-95"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className="cursor-pointer rounded-lg px-2.5 py-1 font-pixel text-[11px] text-white transition-transform active:scale-95"
            style={{ backgroundColor: isMuted ? "#dc2638" : palette.accent }}
          >
            {isMuted ? "MUTED" : "LIVE"}
          </button>
        </div>

        <div className="space-y-3">
          {AMBIENT_CHANNELS.map((ch) => {
            const pct = Math.round((volumes[ch.id] ?? 0) * 100);
            return (
              <div key={ch.id} className="rounded-xl bg-current/6 px-3.5 py-2.5">
                <div className="mb-1 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{ch.label}</div>
                    <div className="text-[11px] opacity-65">{ch.desc}</div>
                  </div>
                  <span className="font-mono text-xs opacity-75">{pct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={pct}
                  onChange={(e) => setChannel(ch.id, Number(e.target.value) / 100)}
                  aria-label={`${ch.label} volume`}
                  className="h-2 w-full cursor-pointer rounded-lg"
                  style={{ accentColor: palette.accent }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </ModalShell>
  );
}

// --- end of Ambient Soundscape Mixer ---
