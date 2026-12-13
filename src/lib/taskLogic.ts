// Todo:
// -> provide pure helpers for nested Project -> Multiple Tasks -> Notes data
//     -> normalize legacy persisted tasks without losing user data
//     -> group tasks under their parent projects plus optional unassigned bucket

import type { MissionProject, MissionTask } from "../types/pomodoro";

export interface ProjectTaskGroup {
  key: string;
  project: MissionProject | null;
  label: string;
  tasks: MissionTask[];
}

// --- Task Normalization & Grouping ---

// Purpose : Ensure older stored tasks lacking projectId or notes load cleanly
// Input   : raw tasks array from localStorage
// Output  : normalized MissionTask[]
export function normalizeTasks(raw: MissionTask[]): MissionTask[] {
  return raw.map((task) => ({
    ...task,
    projectId: typeof task.projectId === "string" ? task.projectId : null,
    notes: typeof task.notes === "string" ? task.notes : "",
    estimatedCycles: Math.max(1, Math.min(20, Math.round(task.estimatedCycles || 1))),
    completedCycles: Math.max(0, Math.round(task.completedCycles || 0)),
  }));
}

// Purpose : Group flat normalized tasks into nested Project -> Multiple Tasks buckets
// Input   : projects (MissionProject[]), tasks (MissionTask[])
// Output  : ordered ProjectTaskGroup[] (named projects first, then General if unassigned tasks exist)
export function groupTasksByProject(
  projects: MissionProject[],
  tasks: MissionTask[],
): ProjectTaskGroup[] {
  const validProjectIds = new Set(projects.map((p) => p.id));
  const groups: ProjectTaskGroup[] = projects.map((project) => ({
    key: project.id,
    project,
    label: project.name,
    tasks: tasks.filter((t) => t.projectId === project.id),
  }));

  const unassigned = tasks.filter((t) => !t.projectId || !validProjectIds.has(t.projectId));
  if (unassigned.length > 0 || projects.length === 0) {
    groups.push({
      key: "__unassigned__",
      project: null,
      label: "General",
      tasks: unassigned,
    });
  }

  return groups;
}

export function findProjectName(
  projects: MissionProject[],
  projectId: string | null,
): string | null {
  if (!projectId) return null;
  return projects.find((p) => p.id === projectId)?.name ?? null;
}

// Purpose : Return all tasks sharing the same project bucket (named project or unassigned General)
// Input   : projects (MissionProject[]), tasks (MissionTask[]), activeTask (MissionTask | null)
// Output  : sibling MissionTask[] in list order
export function getProjectSiblings(
  projects: MissionProject[],
  tasks: MissionTask[],
  activeTask: MissionTask | null,
): MissionTask[] {
  if (!activeTask) return [];
  const validProjectIds = new Set(projects.map((p) => p.id));
  const isAssigned = Boolean(activeTask.projectId && validProjectIds.has(activeTask.projectId));

  if (isAssigned) {
    return tasks.filter((t) => t.projectId === activeTask.projectId);
  }
  return tasks.filter((t) => !t.projectId || !validProjectIds.has(t.projectId));
}

// Purpose : Step to previous (-1) or next (+1) sibling task with wrap-around
// Input   : siblings (MissionTask[]), activeTaskId (string | null), delta (-1 | 1)
// Output  : next task id or null if fewer than 2 siblings
export function stepSiblingTaskId(
  siblings: MissionTask[],
  activeTaskId: string | null,
  delta: -1 | 1,
): string | null {
  if (siblings.length <= 1 || !activeTaskId) return null;
  const idx = siblings.findIndex((t) => t.id === activeTaskId);
  if (idx === -1) return siblings[0].id;
  const nextIdx = (idx + delta + siblings.length) % siblings.length;
  return siblings[nextIdx].id;
}

// --- end of Task Normalization & Grouping ---
