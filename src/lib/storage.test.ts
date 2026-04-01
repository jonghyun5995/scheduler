import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getSettings, saveSettings,
  getPinned, addPinned, updatePinned, deletePinned,
  getDeferred, saveDeferred, clearDeferred,
  getArchive, addToArchive, removeFromArchive,
} from "./storage";
import { DEFAULT_SETTINGS } from "./types";

// Mock localStorage
const store: Record<string, string> = {};
beforeEach(() => {
  Object.keys(store).forEach((k) => delete store[k]);
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => { store[key] = val; },
    removeItem: (key: string) => { delete store[key]; },
  });
});

describe("Settings", () => {
  it("returns default settings when none saved", () => {
    expect(getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it("saves and retrieves settings", () => {
    saveSettings({ dayStartHour: 7, dayEndHour: 22 });
    expect(getSettings()).toEqual({ dayStartHour: 7, dayEndHour: 22 });
  });
});

describe("Pinned", () => {
  it("returns empty array when none saved", () => {
    expect(getPinned()).toEqual([]);
  });

  it("adds a pinned item", () => {
    addPinned({
      id: "pin_1", title: "회의", days: [1, 3], time: "10:00",
      duration: 60, category: "work", description: "주간 회의",
    });
    const items = getPinned();
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe("회의");
    expect(items[0].days).toEqual([1, 3]);
  });

  it("updates a pinned item", () => {
    addPinned({
      id: "pin_1", title: "회의", days: [1], time: "10:00",
      duration: 60, category: "work", description: "",
    });
    updatePinned("pin_1", { title: "팀 회의", days: [1, 5] });
    const items = getPinned();
    expect(items[0].title).toBe("팀 회의");
    expect(items[0].days).toEqual([1, 5]);
  });

  it("deletes a pinned item", () => {
    addPinned({
      id: "pin_1", title: "회의", days: [1], time: "10:00",
      duration: 60, category: "work", description: "",
    });
    addPinned({
      id: "pin_2", title: "운동", days: [3, 5], time: "19:00",
      duration: 90, category: "exercise", description: "",
    });
    deletePinned("pin_1");
    expect(getPinned()).toHaveLength(1);
    expect(getPinned()[0].id).toBe("pin_2");
  });

  it("handles delete of non-existent id gracefully", () => {
    deletePinned("non_existent");
    expect(getPinned()).toEqual([]);
  });
});

describe("Deferred", () => {
  it("returns empty array when none saved", () => {
    expect(getDeferred()).toEqual([]);
  });

  it("saves and clears deferred items", () => {
    saveDeferred([
      { id: "def_1", task: "기획서", category: "work", duration: 60, originalDate: "2026-03-15", deferredAt: Date.now() },
    ]);
    expect(getDeferred()).toHaveLength(1);
    clearDeferred();
    expect(getDeferred()).toEqual([]);
  });
});

describe("Archive", () => {
  it("returns empty array when none saved", () => {
    expect(getArchive()).toEqual([]);
  });

  it("adds items to archive", () => {
    addToArchive([
      { id: "arc_1", task: "독서", category: "study", duration: 30, archivedAt: Date.now() },
    ]);
    expect(getArchive()).toHaveLength(1);
  });

  it("limits archive to 30 items", () => {
    const items = Array.from({ length: 35 }, (_, i) => ({
      id: `arc_${i}`, task: `Task ${i}`, category: "work" as const,
      duration: 30, archivedAt: Date.now() - i,
    }));
    addToArchive(items);
    expect(getArchive()).toHaveLength(30);
  });

  it("removes item from archive and returns it", () => {
    addToArchive([
      { id: "arc_1", task: "독서", category: "study", duration: 30, archivedAt: Date.now() },
      { id: "arc_2", task: "운동", category: "exercise", duration: 60, archivedAt: Date.now() },
    ]);
    const removed = removeFromArchive("arc_1");
    expect(removed?.task).toBe("독서");
    expect(getArchive()).toHaveLength(1);
    expect(getArchive()[0].id).toBe("arc_2");
  });

  it("returns undefined when removing non-existent id", () => {
    const removed = removeFromArchive("non_existent");
    expect(removed).toBeUndefined();
  });
});
