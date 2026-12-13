// Todo:
// -> render floating top header bar matching PomoFox silhouette
//     -> brand mark on left + music, tasks, stats, fullscreen, and Trigger status pill on right

import type { PaletteTokens } from "../config/palettes";
import type { SceneMeta } from "../config/scenes";
import type { PanelId, UiSkin } from "../types/pomodoro";
import { FullscreenIcon, MusicIcon, StatsIcon, TasksIcon, TriggerBadgeIcon } from "./Icons";
import { getSurfaceClass } from "./ModalShell";
import { TactileButton } from "./TactileButton";

interface TopBarProps {
  palette: PaletteTokens;
  skin: UiSkin;
  scene: SceneMeta;
  activePanel: PanelId;
  hasActiveAudio: boolean;
  pendingTasksCount: number;
  isFullscreen: boolean;
  onTogglePanel: (panel: Exclude<PanelId, null>) => void;
  onToggleFullscreen: () => void;
  onOpenScenes: () => void;
}

// --- Floating Top Header Bar ---

export function TopBar({
  palette,
  skin,
  scene,
  activePanel,
  hasActiveAudio,
  pendingTasksCount,
  isFullscreen,
  onTogglePanel,
  onToggleFullscreen,
  onOpenScenes,
}: TopBarProps) {
  const pillRadius = skin === "pixel" ? "rounded-md" : "rounded-2xl";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center px-3">
      <div
        className={`pointer-events-auto flex w-full max-w-[540px] items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-3.5 ${pillRadius} ${getSurfaceClass(skin, scene.tone)}`}
      >
        <div className="flex min-w-0 items-center gap-1.5 select-none sm:gap-2">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]"
            style={{
              backgroundColor: palette.accent,
              boxShadow: `0 0 10px ${palette.accentGlow}`,
            }}
          />
          <span
            className="truncate font-pixel text-sm tracking-tight sm:text-lg"
            style={{ color: palette.accent }}
          >
            pomoyuma
          </span>
        </div>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label="Primary actions">
          <div className="relative">
            <TactileButton
              tone={activePanel === "audio" ? "accent" : "dark"}
              palette={palette}
              skin={skin}
              sizeClass="h-8 w-8 sm:h-9 sm:w-9"
              aria-label="Ambient soundscape"
              title="Soundscape & Lo-Fi"
              onClick={() => onTogglePanel("audio")}
            >
              <MusicIcon />
            </TactileButton>
            {hasActiveAudio ? (
              <span
                className="pointer-events-none absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-slate-950"
                style={{ backgroundColor: palette.ringStart }}
              />
            ) : null}
          </div>

          <div className="relative">
            <TactileButton
              tone={activePanel === "tasks" ? "accent" : "dark"}
              palette={palette}
              skin={skin}
              sizeClass="h-8 w-8 sm:h-9 sm:w-9"
              aria-label="Mission tasks"
              title="Mission Tasks"
              onClick={() => onTogglePanel("tasks")}
            >
              <TasksIcon />
            </TactileButton>
            {pendingTasksCount > 0 ? (
              <span className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {pendingTasksCount > 9 ? "9+" : pendingTasksCount}
              </span>
            ) : null}
          </div>

          <TactileButton
            tone={activePanel === "stats" ? "accent" : "dark"}
            palette={palette}
            skin={skin}
            sizeClass="h-8 w-8 sm:h-9 sm:w-9"
            aria-label="Focus statistics"
            title="Focus Statistics"
            onClick={() => onTogglePanel("stats")}
          >
            <StatsIcon />
          </TactileButton>

          <TactileButton
            tone={isFullscreen ? "accent" : "dark"}
            palette={palette}
            skin={skin}
            sizeClass="h-8 w-8 sm:h-9 sm:w-9"
            aria-label="Toggle fullscreen"
            title="Fullscreen (F)"
            onClick={onToggleFullscreen}
          >
            <FullscreenIcon />
          </TactileButton>

          <TactileButton
            tone="replica"
            palette={palette}
            skin={skin}
            sizeClass="h-8 w-8 sm:h-9 sm:w-auto sm:px-1"
            aria-label="Switch scene"
            title={`Scene: ${scene.label}`}
            onClick={onOpenScenes}
          >
            <span className="flex items-center gap-1.5 font-pixel text-[11px] tracking-wide whitespace-nowrap sm:px-1">
              <TriggerBadgeIcon />
              <span className="hidden sm:inline">tamakoma-2</span>
            </span>
          </TactileButton>
        </nav>
      </div>
    </header>
  );
}

// --- end of Floating Top Header Bar ---
