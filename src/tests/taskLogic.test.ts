// Todo:
// -> verify backward-compatible task normalization and nested Project -> Tasks grouping

import { describe, expect, it } from "vitest";
import {
  findProjectName,
  getProjectSiblings,
  groupTasksByProject,
  normalizeTasks,
  stepSiblingTaskId,
} from "../lib/taskLogic";
import type { MissionProject, MissionTask } from "../types/pomodoro";

describe("Nested Project and Task Logic", () => {
  it("normalizes legacy tasks without projectId or notes safely", () => {
    const legacy = [
      {
        id: "t1",
        title: "Legacy task",
        estimatedCycles: 0,
        completedCycles: -1,
        done: false,
        createdAt: 1,
      } as unknown as MissionTask,
    ];

    const normalized = normalizeTasks(legacy);
    expect(normalized[0].projectId).toBeNull();
    expect(normalized[0].notes).toBe("");
    expect(normalized[0].estimatedCycles).toBe(1);
    expect(normalized[0].completedCycles).toBe(0);
  });

  it("groups multiple tasks under their parent project and routes orphaned tasks to General", () => {
    const projects: MissionProject[] = [
      { id: "p1", name: "Border Rank Wars", createdAt: 1 },
      { id: "p2", name: "Study", createdAt: 2 },
    ];
    const tasks: MissionTask[] = [
      { id: "t1", title: "Review replay", estimatedCycles: 2, completedCycles: 0, done: false, projectId: "p1", notes: "- [ ] clip 1", createdAt: 1 },
      { id: "t2", title: "Train Grasshopper", estimatedCycles: 3, completedCycles: 1, done: false, projectId: "p1", notes: "", createdAt: 2 },
      { id: "t3", title: "Orphan task", estimatedCycles: 1, completedCycles: 0, done: false, projectId: "deleted-proj", notes: "fallback", createdAt: 3 },
    ];

    const groups = groupTasksByProject(projects, tasks);
    expect(groups).toHaveLength(3);
    expect(groups[0].label).toBe("Border Rank Wars");
    expect(groups[0].tasks).toHaveLength(2);
    expect(groups[1].label).toBe("Study");
    expect(groups[1].tasks).toHaveLength(0);
    expect(groups[2].label).toBe("General");
    expect(groups[2].tasks.map((t) => t.id)).toEqual(["t3"]);
  });

  it("resolves project display name cleanly when assigned", () => {
    const projects: MissionProject[] = [{ id: "p1", name: "Tamakoma", createdAt: 1 }];
    expect(findProjectName(projects, "p1")).toBe("Tamakoma");
    expect(findProjectName(projects, null)).toBeNull();
    expect(findProjectName(projects, "missing")).toBeNull();
  });

  it("cycles previous and next sibling tasks within the active project with wrap-around", () => {
    const projects: MissionProject[] = [{ id: "p1", name: "Rank Wars", createdAt: 1 }];
    const tasks: MissionTask[] = [
      { id: "t1", title: "Task 1", estimatedCycles: 1, completedCycles: 0, done: false, projectId: "p1", notes: "", createdAt: 1 },
      { id: "t2", title: "Task 2", estimatedCycles: 1, completedCycles: 0, done: false, projectId: "p1", notes: "", createdAt: 2 },
      { id: "t3", title: "General Task", estimatedCycles: 1, completedCycles: 0, done: false, projectId: null, notes: "", createdAt: 3 },
    ];

    const p1Siblings = getProjectSiblings(projects, tasks, tasks[0]);
    expect(p1Siblings.map((t) => t.id)).toEqual(["t1", "t2"]);
    expect(stepSiblingTaskId(p1Siblings, "t1", 1)).toBe("t2");
    expect(stepSiblingTaskId(p1Siblings, "t2", 1)).toBe("t1");
    expect(stepSiblingTaskId(p1Siblings, "t1", -1)).toBe("t2");

    const generalSiblings = getProjectSiblings(projects, tasks, tasks[2]);
    expect(generalSiblings).toHaveLength(1);
    expect(stepSiblingTaskId(generalSiblings, "t3", 1)).toBeNull();
  });
});
