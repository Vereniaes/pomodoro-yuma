// Todo:
// -> manage nested Project -> Multiple Tasks -> Notes workflow
//     -> render Pomofocus-style task editor (title, Est Pomodoros steppers, notes textarea, + Add Project)
//     -> group tasks under collapsible Project sections with plain-text notes cards
//     -> support selecting active task, toggling completion, editing, and deleting

import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { PaletteTokens } from "../config/palettes";
import { groupTasksByProject } from "../lib/taskLogic";
import type { MissionProject, MissionTask, SceneTone, TaskDraft, UiSkin } from "../types/pomodoro";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  FolderIcon,
  MoreVertIcon,
  TrashIcon,
} from "./Icons";
import { ModalShell } from "./ModalShell";

interface TasksPanelProps {
  open: boolean;
  projects: MissionProject[];
  tasks: MissionTask[];
  activeTaskId: string | null;
  initialEditTaskId: string | null;
  skin: UiSkin;
  tone: SceneTone;
  palette: PaletteTokens;
  onAddProject: (name: string) => MissionProject | null;
  onDeleteProject: (id: string) => void;
  onAddTask: (draft: TaskDraft) => void;
  onUpdateTask: (id: string, draft: TaskDraft) => void;
  onToggleTask: (id: string) => void;
  onSelectActiveTask: (id: string | null) => void;
  onDeleteTask: (id: string) => void;
  onClearDone: () => void;
  onClose: () => void;
}

const EMPTY_DRAFT: TaskDraft = {
  title: "",
  estimatedCycles: 1,
  projectId: null,
  notes: "",
};

// --- Mission Tasks & Projects Panel ---

export function TasksPanel({
  open,
  projects,
  tasks,
  activeTaskId,
  initialEditTaskId,
  skin,
  tone,
  palette,
  onAddProject,
  onDeleteProject,
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onSelectActiveTask,
  onDeleteTask,
  onClearDone,
  onClose,
}: TasksPanelProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [draft, setDraft] = useState<TaskDraft>(EMPTY_DRAFT);
  const [addingProject, setAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  // Sync editor state when modal opens (open edit directly if requested, or open add form when empty)
  useEffect(
    function syncEditorOnOpen() {
      if (!open) return;
      if (initialEditTaskId) {
        const target = tasks.find((t) => t.id === initialEditTaskId);
        if (target) {
          setEditingTaskId(target.id);
          setDraft({
            title: target.title,
            estimatedCycles: target.estimatedCycles,
            projectId: target.projectId,
            notes: target.notes,
          });
          setEditorOpen(true);
          setAddingProject(false);
          return;
        }
      }
      if (tasks.length === 0) {
        setEditingTaskId(null);
        setDraft(EMPTY_DRAFT);
        setEditorOpen(true);
      } else {
        setEditorOpen(false);
        setEditingTaskId(null);
      }
      setAddingProject(false);
    },
    [open, initialEditTaskId],
  );

  const groups = useMemo(() => groupTasksByProject(projects, tasks), [projects, tasks]);
  const hasDone = tasks.some((t) => t.done);

  const openCreateForm = (presetProjectId: string | null = null) => {
    setEditingTaskId(null);
    setDraft({ ...EMPTY_DRAFT, projectId: presetProjectId });
    setAddingProject(false);
    setEditorOpen(true);
  };

  const openEditForm = (task: MissionTask) => {
    setEditingTaskId(task.id);
    setDraft({
      title: task.title,
      estimatedCycles: task.estimatedCycles,
      projectId: task.projectId,
      notes: task.notes,
    });
    setAddingProject(false);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingTaskId(null);
    setAddingProject(false);
    setNewProjectName("");
  };

  const stepEstimate = (delta: number) => {
    setDraft((prev) => ({
      ...prev,
      estimatedCycles: Math.max(1, Math.min(20, prev.estimatedCycles + delta)),
    }));
  };

  const handleCreateProject = () => {
    const created = onAddProject(newProjectName);
    if (!created) return;
    setDraft((prev) => ({ ...prev, projectId: created.id }));
    setNewProjectName("");
    setAddingProject(false);
  };

  const handleSaveTask = (e: FormEvent) => {
    e.preventDefault();
    const cleanedTitle = draft.title.trim();
    if (!cleanedTitle) return;

    const payload: TaskDraft = {
      title: cleanedTitle,
      estimatedCycles: Math.max(1, Math.min(20, Math.round(draft.estimatedCycles || 1))),
      projectId: draft.projectId,
      notes: draft.notes,
    };

    if (editingTaskId) {
      onUpdateTask(editingTaskId, payload);
    } else {
      onAddTask(payload);
    }
    closeEditor();
  };

  const notesBoxClass =
    tone === "dark"
      ? "bg-amber-200/12 text-amber-50/95 border border-amber-300/20"
      : "bg-amber-50/90 text-slate-800 border border-amber-200/80";

  const editorCardClass =
    tone === "dark"
      ? "bg-slate-900/90 border border-white/15 text-slate-100"
      : "bg-white/95 border border-slate-200 text-slate-900 shadow-sm";

  return (
    <ModalShell
      open={open}
      title="Tasks"
      skin={skin}
      tone={tone}
      maxWidthClass="max-w-xl"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Top quick action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (editorOpen && !editingTaskId ? closeEditor() : openCreateForm(null))}
            className="cursor-pointer rounded-xl px-3.5 py-2 font-pixel text-[11px] text-white transition-transform active:scale-95"
            style={{ backgroundColor: palette.accent }}
          >
            {editorOpen && !editingTaskId ? "CLOSE FORM" : "+ ADD TASK"}
          </button>

          {hasDone ? (
            <button
              type="button"
              onClick={onClearDone}
              className="cursor-pointer text-xs font-semibold opacity-65 hover:underline hover:opacity-100"
            >
              Clear completed
            </button>
          ) : null}
        </div>

        {/* Add / Edit Task Form matching Pomofocus reference */}
        {editorOpen ? (
          <form
            onSubmit={handleSaveTask}
            className={`overflow-hidden rounded-2xl ${editorCardClass}`}
          >
            <div className="space-y-3.5 p-4">
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="What are you working on?"
                maxLength={100}
                autoFocus
                className="w-full bg-transparent text-base font-semibold italic outline-none placeholder:opacity-45"
              />

              {/* Est Pomodoros with up/down steppers */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold opacity-80">Est Pomodoros</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={draft.estimatedCycles}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        estimatedCycles: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                      }))
                    }
                    className="h-9 w-20 rounded-lg border border-current/15 bg-current/6 px-3 font-mono text-sm font-bold outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => stepEstimate(1)}
                    aria-label="Increase estimated pomodoros"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-current/20 bg-current/5 transition-transform hover:bg-current/12 active:scale-95"
                  >
                    <ChevronUpIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepEstimate(-1)}
                    aria-label="Decrease estimated pomodoros"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-current/20 bg-current/5 transition-transform hover:bg-current/12 active:scale-95"
                  >
                    <ChevronDownIcon />
                  </button>
                </div>
              </div>

              {/* Plain Notes Textarea */}
              <textarea
                rows={3}
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Some notes..."
                className="w-full resize-y rounded-xl border border-current/15 bg-current/6 px-3 py-2 text-sm leading-relaxed outline-none focus:border-cyan-400"
              />

              {/* Project Assignment & Inline + Add Project */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, projectId: null }))}
                    className="cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                    style={{
                      borderColor:
                        draft.projectId === null ? palette.accent : "rgba(148,163,184,0.3)",
                      backgroundColor:
                        draft.projectId === null ? palette.accent : "transparent",
                      color: draft.projectId === null ? "#ffffff" : "inherit",
                    }}
                  >
                    General
                  </button>

                  {projects.map((project) => {
                    const selected = draft.projectId === project.id;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => setDraft((prev) => ({ ...prev, projectId: project.id }))}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
                        style={{
                          borderColor: selected ? palette.accent : "rgba(148,163,184,0.3)",
                          backgroundColor: selected ? palette.accent : "transparent",
                          color: selected ? "#ffffff" : "inherit",
                        }}
                      >
                        <FolderIcon className="h-3 w-3" />
                        <span>{project.name}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setAddingProject((v) => !v)}
                    className="cursor-pointer px-1.5 py-1 text-xs font-semibold underline opacity-75 hover:opacity-100"
                  >
                    + Add Project
                  </button>
                </div>

                {addingProject ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCreateProject();
                        }
                      }}
                      placeholder="New project name..."
                      maxLength={40}
                      className="flex-1 rounded-lg border border-current/20 bg-current/6 px-3 py-1.5 text-xs outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleCreateProject}
                      className="cursor-pointer rounded-lg px-3 py-1.5 font-pixel text-[10px] text-white active:scale-95"
                      style={{ backgroundColor: palette.accent }}
                    >
                      CREATE
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Editor Footer Actions */}
            <div className="flex items-center justify-between border-t border-current/10 bg-current/5 px-4 py-2.5">
              <div>
                {editingTaskId ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTask(editingTaskId);
                      closeEditor();
                    }}
                    className="cursor-pointer text-xs font-semibold text-rose-500 hover:underline"
                  >
                    Delete
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="cursor-pointer text-xs font-semibold opacity-65 hover:opacity-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-slate-800 px-4 py-1.5 text-xs font-bold text-white transition-transform hover:bg-slate-700 active:scale-95 dark:bg-slate-200 dark:text-slate-900"
                  style={{ backgroundColor: palette.accent, color: "#ffffff" }}
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        ) : null}

        {/* Nested Project -> Multiple Tasks -> Notes List */}
        {tasks.length === 0 && projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-current/15 px-4 py-6 text-center text-xs opacity-65">
            No tasks yet. Create a project or save a task above to display it below the timer.
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <section key={group.key} className="space-y-2">
                <div className="flex items-center justify-between border-b border-current/10 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <FolderIcon className="h-3.5 w-3.5 opacity-75" />
                    <h3 className="font-pixel text-[11px] tracking-wide uppercase">
                      {group.label}
                    </h3>
                    <span className="font-mono text-[10px] opacity-55">
                      ({group.tasks.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openCreateForm(group.project?.id ?? null)}
                      className="cursor-pointer rounded-md bg-current/8 px-2 py-0.5 text-[10px] font-semibold hover:bg-current/15"
                    >
                      + Task
                    </button>
                    {group.project ? (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(group.project!.id)}
                        aria-label={`Delete project ${group.project.name}`}
                        title="Delete project (keeps tasks in General)"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md opacity-55 hover:bg-rose-500/15 hover:text-rose-500 hover:opacity-100"
                      >
                        <TrashIcon />
                      </button>
                    ) : null}
                  </div>
                </div>

                {group.tasks.length === 0 ? (
                  <p className="px-2 py-1 text-xs opacity-50">No tasks in this project yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {group.tasks.map((task) => {
                      const isActive = task.id === activeTaskId;
                      return (
                        <li
                          key={task.id}
                          className="overflow-hidden rounded-xl border transition-colors"
                          style={{
                            borderColor: isActive ? palette.accent : "rgba(148,163,184,0.25)",
                            borderLeftWidth: isActive ? "5px" : "1px",
                            borderLeftColor: isActive ? palette.accent : "rgba(148,163,184,0.25)",
                            backgroundColor: isActive
                              ? "rgba(56,189,248,0.1)"
                              : "rgba(148,163,184,0.06)",
                          }}
                        >
                          <div className="flex items-center gap-2.5 px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() => onToggleTask(task.id)}
                              aria-label={task.done ? "Mark incomplete" : "Mark complete"}
                              className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors"
                              style={{
                                backgroundColor: task.done ? palette.accent : "transparent",
                                borderColor: task.done
                                  ? palette.accent
                                  : "rgba(148, 163, 184, 0.65)",
                                color: task.done ? "#ffffff" : "inherit",
                              }}
                            >
                              {task.done ? <CheckIcon /> : null}
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectActiveTask(isActive ? null : task.id)}
                              className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left"
                            >
                              <span
                                className={`truncate text-sm font-semibold ${
                                  task.done ? "line-through opacity-50" : ""
                                }`}
                              >
                                {task.title}
                              </span>
                              <span className="shrink-0 font-mono text-xs font-bold opacity-70">
                                {task.completedCycles}/{task.estimatedCycles}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditForm(task)}
                              aria-label={`Edit ${task.title}`}
                              title="Edit task"
                              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-current/15 bg-current/6 opacity-75 hover:bg-current/14 hover:opacity-100"
                            >
                              <MoreVertIcon />
                            </button>
                          </div>

                          {task.notes.trim().length > 0 ? (
                            <div className="px-3 pb-3">
                              <div
                                className={`rounded-lg px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words ${notesBoxClass}`}
                              >
                                {task.notes}
                              </div>
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

// --- end of Mission Tasks & Projects Panel ---
