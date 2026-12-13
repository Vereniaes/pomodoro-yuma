// Todo:
// -> render left-edge quick scene selector handle and slide-out drawer
//     -> display all 6 World Trigger video scene thumbnails (Border HQ & Tamakoma Branch)
//     -> toggle Auto Phase Sync, 3D Trion Particles, and Low-Power mode quickly

import { AnimatePresence, m } from "framer-motion";
import type { PaletteTokens } from "../config/palettes";
import { SCENES, type SceneMeta } from "../config/scenes";
import type { PomodoroSettings, SceneId } from "../types/pomodoro";
import { ChevronRightIcon, CloseIcon } from "./Icons";
import { getSurfaceClass } from "./ModalShell";

interface SceneDrawerProps {
  open: boolean;
  activeScene: SceneMeta;
  settings: PomodoroSettings;
  palette: PaletteTokens;
  onToggleOpen: () => void;
  onSelectScene: (id: SceneId) => void;
  onUpdateSettings: (patch: Partial<PomodoroSettings>) => void;
}

// --- Left-Edge Scene Drawer ---

export function SceneDrawer({
  open,
  activeScene,
  settings,
  palette,
  onToggleOpen,
  onSelectScene,
  onUpdateSettings,
}: SceneDrawerProps) {
  const radiusClass = settings.skin === "pixel" ? "rounded-r-md" : "rounded-r-3xl";

  return (
    <>
      {/* Left viewport pull handle (matches PomoFox left edge trigger) */}
      <button
        type="button"
        onClick={onToggleOpen}
        aria-label="Open scene selector"
        title="World Trigger Scenes"
        className="fixed top-1/2 left-0 z-30 flex h-11 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-full bg-slate-900/75 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:w-8 hover:bg-slate-900/90"
      >
        <ChevronRightIcon className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open ? (
          <>
            <m.div
              key="drawer-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onToggleOpen}
              className="fixed inset-0 z-30 bg-slate-950/35"
            />
            <m.aside
              key="drawer-panel"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: [0.32, 0.72, 0, 1] }}
              className={`fixed top-4 bottom-4 left-0 z-40 flex w-[300px] max-w-[85vw] flex-col overflow-hidden ${radiusClass} ${getSurfaceClass(settings.skin, activeScene.tone)}`}
              aria-label="Scene selector"
            >
              <div className="flex items-center justify-between border-b border-current/10 px-4 py-3.5">
                <div>
                  <h2 className="font-pixel text-sm">Mikado Scenes</h2>
                  <p className="text-[11px] opacity-65">Border HQ & Tamakoma Branch</p>
                </div>
                <button
                  type="button"
                  onClick={onToggleOpen}
                  aria-label="Close scene selector"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-current/8 hover:bg-current/15"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {(["Tamakoma Branch", "Border HQ"] as const).map((group) => (
                  <div key={group} className="space-y-2">
                    <div className="font-pixel text-[11px] tracking-wider uppercase opacity-70">
                      {group}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {SCENES.filter((s) => s.location === group).map((scene) => {
                        const selected = activeScene.id === scene.id;
                        return (
                          <button
                            key={scene.id}
                            type="button"
                            onClick={() => onSelectScene(scene.id)}
                            className="group relative h-20 w-full cursor-pointer overflow-hidden rounded-xl text-left transition-transform duration-150 active:scale-[0.98]"
                            style={{
                              outline: selected ? `2.5px solid ${palette.accent}` : "1px solid rgba(148,163,184,0.3)",
                              outlineOffset: selected ? "2px" : "0px",
                            }}
                          >
                            <img
                              src={scene.posterSrc}
                              alt={scene.label}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                            <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between">
                              <span className="font-pixel text-xs text-white">{scene.timeOfDay}</span>
                              {selected ? (
                                <span
                                  className="rounded px-1.5 py-0.5 font-pixel text-[9px] text-white"
                                  style={{ backgroundColor: palette.accent }}
                                >
                                  ACTIVE
                                </span>
                              ) : null}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="space-y-2.5 border-t border-current/10 pt-3 text-xs">
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span>Auto-sync Day / Sunset / Night</span>
                    <input
                      type="checkbox"
                      checked={settings.autoSyncScene}
                      onChange={(e) => onUpdateSettings({ autoSyncScene: e.target.checked })}
                      className="h-4 w-4 accent-cyan-500"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span>3D Trion Particles</span>
                    <input
                      type="checkbox"
                      checked={settings.show3DParticles}
                      onChange={(e) => onUpdateSettings({ show3DParticles: e.target.checked })}
                      className="h-4 w-4 accent-cyan-500"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span>Low-Power Static Mode</span>
                    <input
                      type="checkbox"
                      checked={settings.lowPowerMode}
                      onChange={(e) => onUpdateSettings({ lowPowerMode: e.target.checked })}
                      className="h-4 w-4 accent-cyan-500"
                    />
                  </label>
                </div>
              </div>
            </m.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

// --- end of Left-Edge Scene Drawer ---
