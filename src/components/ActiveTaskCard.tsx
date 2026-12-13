// Todo:
// -> render detached active task card directly beneath TimerCard's 3 mode buttons
//     -> display project header with inline previous/next task quick-switch arrows
//     -> display left accent stripe, completion toggle, cycle ratio, edit menu, and plain notes box

import { AnimatePresence, m } from "framer-motion";
import type { PaletteTokens } from "../config/palettes";
import type { MissionTask, SceneTone, UiSkin } from "../types/pomodoro";
import { CheckIcon, ChevronRightIcon, FolderIcon, MoreVertIcon } from "./Icons";
import { getSurfaceClass } from "./ModalShell";

interface ActiveTaskCardProps {
  task: MissionTask | null;
  projectName: string | null;
  siblingIndex: number;
  siblingCount: number;
  skin: UiSkin;
  tone: SceneTone;
  palette: PaletteTokens;
  onToggleDone: (id: string) => void;
  onEditTask: (id: string) => void;
  onStepTask: (delta: -1 | 1) => void;
}

// --- Detached Active Task Card ---

export function ActiveTaskCard({
  task,
  projectName,
  siblingIndex,
  siblingCount,
  skin,
  tone,
  palette,
  onToggleDone,
  onEditTask,
  onStepTask,
}: ActiveTaskCardProps) {
  const cardRadius = skin === "pixel" ? "rounded-md" : "rounded-2xl";
  const notesRadius = skin === "pixel" ? "rounded-[4px]" : "rounded-xl";
  const notesStyle =
    tone === "dark"
      ? "bg-amber-200/12 text-amber-50/95 border border-amber-300/20"
      : "bg-amber-50/90 text-slate-800 border border-amber-200/80";

  const canSwitch = siblingCount > 1;
  const showMetaRow = Boolean(projectName || canSwitch);

  return (
    <AnimatePresence>
      {task ? (
        <m.div
          key="active-task-card"
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className={`relative mt-3 w-[346px] max-w-[94vw] overflow-hidden p-3.5 sm:w-[372px] ${cardRadius} ${getSurfaceClass(skin, tone)}`}
          style={{ borderLeft: `5px solid ${palette.accent}` }}
          aria-label="Active mission task"
        >
          {showMetaRow ? (
            <div className="mb-2 flex items-center justify-between gap-2">
              <div
                className="inline-flex min-w-0 items-center gap-1 font-pixel text-[9px] tracking-wide uppercase opacity-90"
                style={{ color: palette.accent }}
              >
                <FolderIcon className="h-3 w-3 shrink-0" />
                <span className="truncate">{projectName ?? "General"}</span>
              </div>

              {canSwitch ? (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onStepTask(-1)}
                    aria-label="Previous task in project"
                    title="Previous task"
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-current/15 bg-current/6 opacity-75 transition-all hover:bg-current/14 hover:opacity-100 active:scale-90"
                  >
                    <ChevronRightIcon className="h-3.5 w-3.5 rotate-180" />
                  </button>
                  <span className="min-w-[2.2rem] text-center font-mono text-[10px] font-bold opacity-70">
                    {siblingIndex + 1}/{siblingCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStepTask(1)}
                    aria-label="Next task in project"
                    title="Next task"
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-current/15 bg-current/6 opacity-75 transition-all hover:bg-current/14 hover:opacity-100 active:scale-90"
                  >
                    <ChevronRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleDone(task.id)}
              aria-label={task.done ? "Mark active task incomplete" : "Mark active task complete"}
              className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-transform active:scale-90"
              style={{
                backgroundColor: task.done ? palette.accent : "transparent",
                borderColor: task.done ? palette.accent : "rgba(148, 163, 184, 0.65)",
                color: task.done ? "#ffffff" : "inherit",
              }}
            >
              {task.done ? <CheckIcon /> : null}
            </button>

            <div
              className={`min-w-0 flex-1 text-sm font-semibold break-words ${
                task.done ? "line-through opacity-55" : ""
              }`}
            >
              {task.title}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <span className="font-mono text-xs font-bold opacity-75">
                {task.completedCycles}/{task.estimatedCycles}
              </span>
              <button
                type="button"
                onClick={() => onEditTask(task.id)}
                aria-label="Edit active task"
                title="Edit task & notes"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-current/15 bg-current/6 opacity-75 transition-all hover:bg-current/14 hover:opacity-100 active:scale-95"
              >
                <MoreVertIcon />
              </button>
            </div>
          </div>

          {task.notes.trim().length > 0 ? (
            <div
              className={`mt-2.5 max-h-32 overflow-y-auto px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words ${notesRadius} ${notesStyle}`}
            >
              {task.notes}
            </div>
          ) : null}
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}

// --- end of Detached Active Task Card ---
