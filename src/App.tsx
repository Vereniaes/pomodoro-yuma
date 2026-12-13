// Todo:
// -> compose Pomodoro Yuma application shell under Framer Motion LazyMotion
//     -> wire persistent settings, projects, tasks, activeTaskId, stats, and ambient soundscape
//     -> connect BackgroundStage, TrionScene3D, TimerCard, ActiveTaskCard, SceneDrawer, and modals
//     -> bind keyboard shortcuts, Fullscreen API, and Picture-in-Picture controller

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { domAnimation, LazyMotion } from "framer-motion";
import { ActiveTaskCard } from "./components/ActiveTaskCard";
import { AudioPanel } from "./components/AudioPanel";
import { BackgroundStage } from "./components/BackgroundStage";
import { SceneDrawer } from "./components/SceneDrawer";
import { SettingsModal } from "./components/SettingsModal";
import { StatsPanel } from "./components/StatsPanel";
import { TasksPanel } from "./components/TasksPanel";
import { TimerCard } from "./components/TimerCard";
import { TopBar } from "./components/TopBar";
const TrionScene3D = lazy(() =>
  import("./components/TrionScene3D").then((mod) => ({ default: mod.TrionScene3D })),
);
import { DEFAULT_AMBIENT_VOLUMES, DEFAULT_SETTINGS, PALETTES } from "./config/palettes";
import { resolveActiveScene } from "./config/scenes";
import { usePersistentState } from "./hooks/usePersistentState";
import { usePomodoro } from "./hooks/usePomodoro";
import { audioEngine } from "./lib/audioEngine";
import { createPipController, type PipController } from "./lib/pip";
import { EMPTY_STATS, recordFocusSession } from "./lib/storage";
import {
  findProjectName,
  getProjectSiblings,
  normalizeTasks,
  stepSiblingTaskId,
} from "./lib/taskLogic";
import { getModeLabel } from "./lib/timerLogic";
import type {
  AmbientVolumes,
  FocusStats,
  MissionProject,
  MissionTask,
  PanelId,
  PomodoroSettings,
  SceneId,
  TaskDraft,
} from "./types/pomodoro";

// --- Root Application ---

export function App() {
  const [settings, setSettings] = usePersistentState<PomodoroSettings>("settings", DEFAULT_SETTINGS);
  const [projects, setProjects] = usePersistentState<MissionProject[]>("projects", []);
  const [rawTasks, setRawTasks] = usePersistentState<MissionTask[]>("tasks", []);
  const [activeTaskId, setActiveTaskId] = usePersistentState<string | null>("activeTaskId", null);
  const [stats, setStats] = usePersistentState<FocusStats>("stats", EMPTY_STATS);
  const [ambientVolumes, setAmbientVolumes] = usePersistentState<AmbientVolumes>(
    "ambient",
    DEFAULT_AMBIENT_VOLUMES,
  );

  const tasks = useMemo(() => normalizeTasks(rawTasks), [rawTasks]);

  const [activePanel, setActivePanel] = useState<PanelId>(null);
  const [initialEditTaskId, setInitialEditTaskId] = useState<string | null>(null);
  const [sceneDrawerOpen, setSceneDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPipOpen, setIsPipOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pipRef = useRef<PipController | null>(null);
  const activeTaskIdRef = useRef<string | null>(activeTaskId);
  activeTaskIdRef.current = activeTaskId;

  const updateSettings = useCallback(
    (patch: Partial<PomodoroSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings],
  );

  const handleFocusComplete = useCallback(
    (minutesCompleted: number) => {
      setStats((prev) => recordFocusSession(prev, minutesCompleted));
      const targetId = activeTaskIdRef.current;
      if (targetId) {
        setRawTasks((prev) =>
          normalizeTasks(prev).map((t) =>
            t.id === targetId ? { ...t, completedCycles: t.completedCycles + 1 } : t,
          ),
        );
      }
    },
    [setStats, setRawTasks],
  );

  const timer = usePomodoro({
    settings,
    onFocusComplete: handleFocusComplete,
  });

  const palette = PALETTES[settings.palette] ?? PALETTES.tamakoma;
  const activeScene = resolveActiveScene(settings.sceneId, timer.mode, settings.autoSyncScene);

  // Sync Web Audio mute and ambient mixer volumes
  useEffect(
    function syncAudioState() {
      audioEngine.setMuted(settings.isMuted);
      audioEngine.syncAmbient(ambientVolumes);
    },
    [settings.isMuted, ambientVolumes],
  );

  useEffect(function disposeAudioOnUnmount() {
    return () => {
      audioEngine.dispose();
    };
  }, []);

  // Initialize PiP controller once
  useEffect(function initPipController() {
    const controller = createPipController(setIsPipOpen);
    pipRef.current = controller;
    return function disposePipController() {
      controller.close();
    };
  }, []);

  useEffect(
    function syncPipContent() {
      pipRef.current?.update(timer.clockText, getModeLabel(timer.mode), palette.accent);
    },
    [timer.clockText, timer.mode, palette.accent],
  );

  // Track Fullscreen API state
  useEffect(function listenFullscreenChanges() {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return function unlistenFullscreenChanges() {
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const togglePip = useCallback(() => {
    const controller = pipRef.current;
    if (!controller) return;
    if (controller.isOpen()) {
      controller.close();
      return;
    }
    void controller.open(canvasRef.current, timer.clockText, getModeLabel(timer.mode), palette.accent);
  }, [timer.clockText, timer.mode, palette.accent]);

  const toggleMute = useCallback(() => {
    updateSettings({ isMuted: !settings.isMuted });
  }, [settings.isMuted, updateSettings]);

  const togglePanel = useCallback((panel: Exclude<PanelId, null>) => {
    setSceneDrawerOpen(false);
    setInitialEditTaskId(null);
    setActivePanel((prev) => (prev === panel ? null : panel));
  }, []);

  const openEditActiveTask = useCallback((taskId: string) => {
    setSceneDrawerOpen(false);
    setInitialEditTaskId(taskId);
    setActivePanel("tasks");
  }, []);

  // Global keyboard shortcuts (disabled while editing text inputs)
  useEffect(
    function bindKeyboardShortcuts() {
      const onKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

        if (e.code === "Escape") {
          setActivePanel(null);
          setInitialEditTaskId(null);
          setSceneDrawerOpen(false);
          return;
        }
        if (activePanel !== null) return;

        if (e.code === "Space") {
          e.preventDefault();
          timer.toggleRun();
        } else if (e.key === "r" || e.key === "R") {
          timer.resetTimer();
        } else if (e.key === "m" || e.key === "M") {
          toggleMute();
        } else if (e.key === "f" || e.key === "F") {
          toggleFullscreen();
        } else if (e.key === "1") {
          timer.selectMode("pomodoro");
        } else if (e.key === "2") {
          timer.selectMode("shortBreak");
        } else if (e.key === "3") {
          timer.selectMode("longBreak");
        }
      };

      window.addEventListener("keydown", onKeyDown);
      return function unbindKeyboardShortcuts() {
        window.removeEventListener("keydown", onKeyDown);
      };
    },
    [activePanel, timer, toggleFullscreen, toggleMute],
  );

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) ?? null,
    [tasks, activeTaskId],
  );
  const activeTaskProjectName = useMemo(
    () => (activeTask ? findProjectName(projects, activeTask.projectId) : null),
    [activeTask, projects],
  );
  const activeSiblings = useMemo(
    () => getProjectSiblings(projects, tasks, activeTask),
    [projects, tasks, activeTask],
  );
  const activeSiblingIndex = useMemo(
    () => (activeTask ? Math.max(0, activeSiblings.findIndex((t) => t.id === activeTask.id)) : 0),
    [activeSiblings, activeTask],
  );

  const handleStepActiveTask = useCallback(
    (delta: -1 | 1) => {
      const nextId = stepSiblingTaskId(activeSiblings, activeTaskId, delta);
      if (nextId) setActiveTaskId(nextId);
    },
    [activeSiblings, activeTaskId, setActiveTaskId],
  );
  const pendingTasksCount = useMemo(() => tasks.filter((t) => !t.done).length, [tasks]);
  const hasActiveAudio = useMemo(
    () => !settings.isMuted && Object.values(ambientVolumes).some((v) => v > 0.005),
    [ambientVolumes, settings.isMuted],
  );

  const handleAddProject = useCallback(
    (name: string): MissionProject | null => {
      const cleaned = name.trim();
      if (!cleaned) return null;
      const existing = projects.find((p) => p.name.toLowerCase() === cleaned.toLowerCase());
      if (existing) return existing;

      const created: MissionProject = {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleaned,
        createdAt: Date.now(),
      };
      setProjects((prev) => [...prev, created]);
      return created;
    },
    [projects, setProjects],
  );

  const handleDeleteProject = useCallback(
    (projectId: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setRawTasks((prev) =>
        normalizeTasks(prev).map((t) => (t.projectId === projectId ? { ...t, projectId: null } : t)),
      );
    },
    [setProjects, setRawTasks],
  );

  const handleAddTask = useCallback(
    (draft: TaskDraft) => {
      const next: MissionTask = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: draft.title,
        estimatedCycles: draft.estimatedCycles,
        completedCycles: 0,
        done: false,
        projectId: draft.projectId,
        notes: draft.notes,
        createdAt: Date.now(),
      };
      setRawTasks((prev) => [next, ...normalizeTasks(prev)]);
      setActiveTaskId(next.id);
    },
    [setRawTasks, setActiveTaskId],
  );

  const handleUpdateTask = useCallback(
    (id: string, draft: TaskDraft) => {
      setRawTasks((prev) =>
        normalizeTasks(prev).map((t) =>
          t.id === id
            ? {
                ...t,
                title: draft.title,
                estimatedCycles: draft.estimatedCycles,
                projectId: draft.projectId,
                notes: draft.notes,
              }
            : t,
        ),
      );
    },
    [setRawTasks],
  );

  const handleToggleTask = useCallback(
    (id: string) => {
      setRawTasks((prev) =>
        normalizeTasks(prev).map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      );
    },
    [setRawTasks],
  );

  const handleDeleteTask = useCallback(
    (id: string) => {
      setRawTasks((prev) => normalizeTasks(prev).filter((t) => t.id !== id));
      setActiveTaskId((cur) => (cur === id ? null : cur));
    },
    [setRawTasks, setActiveTaskId],
  );

  const handleClearDone = useCallback(() => {
    setRawTasks((prev) => {
      const kept = normalizeTasks(prev).filter((t) => !t.done);
      setActiveTaskId((cur) => (kept.some((t) => t.id === cur) ? cur : null));
      return kept;
    });
  }, [setRawTasks, setActiveTaskId]);

  const handleSelectScene = useCallback(
    (id: SceneId) => {
      updateSettings({ sceneId: id, autoSyncScene: false });
    },
    [updateSettings],
  );

  return (
    <LazyMotion features={domAnimation} strict>
      <div
        className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden overflow-y-auto px-4 pt-20 pb-12"
        style={{ ["--accent-color" as string]: palette.accent }}
      >
        <BackgroundStage scene={activeScene} lowPowerMode={settings.lowPowerMode} />

        <Suspense fallback={null}>
          <TrionScene3D
            accentHex={palette.particleHex}
            isRunning={timer.isRunning}
            enabled={settings.show3DParticles}
            lowPowerMode={settings.lowPowerMode}
          />
        </Suspense>

        <TopBar
          palette={palette}
          skin={settings.skin}
          scene={activeScene}
          activePanel={activePanel}
          hasActiveAudio={hasActiveAudio}
          pendingTasksCount={pendingTasksCount}
          isFullscreen={isFullscreen}
          onTogglePanel={togglePanel}
          onToggleFullscreen={toggleFullscreen}
          onOpenScenes={() => {
            setActivePanel(null);
            setSceneDrawerOpen((v) => !v);
          }}
        />

        <main className="relative z-20 flex flex-col items-center">
          <TimerCard
            mode={timer.mode}
            isRunning={timer.isRunning}
            clockText={timer.clockText}
            progress={timer.progress}
            cycleNumber={timer.cycleNumber}
            completedInCycle={timer.completedInCycle}
            justCompleted={timer.justCompleted}
            isPipOpen={isPipOpen}
            settings={settings}
            palette={palette}
            scene={activeScene}
            canvasRef={canvasRef}
            onToggleRun={timer.toggleRun}
            onReset={timer.resetTimer}
            onToggleMute={toggleMute}
            onOpenSettings={() => togglePanel("settings")}
            onTogglePip={togglePip}
            onSelectMode={timer.selectMode}
          />

          <ActiveTaskCard
            task={activeTask}
            projectName={activeTaskProjectName}
            siblingIndex={activeSiblingIndex}
            siblingCount={activeSiblings.length}
            skin={settings.skin}
            tone={activeScene.tone}
            palette={palette}
            onToggleDone={handleToggleTask}
            onEditTask={openEditActiveTask}
            onStepTask={handleStepActiveTask}
          />
        </main>

        {/* Subtle bottom-right scene & shortcut caption */}
        <footer className="pointer-events-none fixed right-4 bottom-3 z-20 hidden items-center gap-3 rounded-full bg-slate-950/45 px-3 py-1 text-[10px] text-white/80 backdrop-blur-md sm:flex">
          <span className="font-pixel tracking-wide">{activeScene.label}</span>
          <span className="opacity-50">|</span>
          <span className="font-mono opacity-75">Space: Start - R: Reset - M: Mute</span>
        </footer>

        <SceneDrawer
          open={sceneDrawerOpen}
          activeScene={activeScene}
          settings={settings}
          palette={palette}
          onToggleOpen={() => setSceneDrawerOpen((v) => !v)}
          onSelectScene={handleSelectScene}
          onUpdateSettings={updateSettings}
        />

        <AudioPanel
          open={activePanel === "audio"}
          volumes={ambientVolumes}
          isMuted={settings.isMuted}
          skin={settings.skin}
          tone={activeScene.tone}
          palette={palette}
          onChangeVolumes={setAmbientVolumes}
          onToggleMute={toggleMute}
          onClose={() => setActivePanel(null)}
        />

        <TasksPanel
          open={activePanel === "tasks"}
          projects={projects}
          tasks={tasks}
          activeTaskId={activeTaskId}
          initialEditTaskId={initialEditTaskId}
          skin={settings.skin}
          tone={activeScene.tone}
          palette={palette}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          onToggleTask={handleToggleTask}
          onSelectActiveTask={setActiveTaskId}
          onDeleteTask={handleDeleteTask}
          onClearDone={handleClearDone}
          onClose={() => {
            setActivePanel(null);
            setInitialEditTaskId(null);
          }}
        />

        <StatsPanel
          open={activePanel === "stats"}
          stats={stats}
          skin={settings.skin}
          tone={activeScene.tone}
          palette={palette}
          onResetStats={() => setStats(EMPTY_STATS)}
          onClose={() => setActivePanel(null)}
        />

        <SettingsModal
          open={activePanel === "settings"}
          settings={settings}
          palette={palette}
          tone={activeScene.tone}
          onUpdate={updateSettings}
          onClose={() => setActivePanel(null)}
        />
      </div>
    </LazyMotion>
  );
}

// --- end of Root Application ---
