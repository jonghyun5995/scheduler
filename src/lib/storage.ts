import { ScheduleItem, ScheduleSummary, UserSettings, DEFAULT_SETTINGS, PinnedItem, DeferredItem, ArchivedItem } from "./types";
import { toLocalDateStr } from "./date-utils";

const STORAGE_KEYS = {
  HISTORY: "tuk_history",
  COMPLETED: "tuk_completed",
  SETTINGS: "tuk_settings",
  PINNED: "tuk_pinned",
  DEFERRED: "tuk_deferred",
  ARCHIVE: "tuk_archive",
} as const;

export interface HistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  inputText: string;
  schedule: ScheduleItem[];
  summary: ScheduleSummary;
  createdAt: number;
}

const MAX_HISTORY = 7;

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded — silently fail
  }
}

export function getHistory(): HistoryEntry[] {
  return safeGet<HistoryEntry[]>(STORAGE_KEYS.HISTORY, []);
}

export function saveToHistory(
  inputText: string,
  schedule: ScheduleItem[],
  summary: ScheduleSummary,
  targetDate?: string
): HistoryEntry {
  const history = getHistory();
  const dateStr = targetDate || toLocalDateStr(new Date());

  const entry: HistoryEntry = {
    id: `hist_${Date.now()}`,
    date: dateStr,
    inputText,
    schedule,
    summary,
    createdAt: Date.now(),
  };

  // Replace target date's entry if exists, otherwise prepend
  const filtered = history.filter((h) => h.date !== dateStr);
  const updated = [entry, ...filtered].slice(0, MAX_HISTORY);
  safeSet(STORAGE_KEYS.HISTORY, updated);
  return entry;
}

export function getCompletedIds(date?: string): string[] {
  const dateStr = date || toLocalDateStr(new Date());
  const all = safeGet<Record<string, string[]>>(STORAGE_KEYS.COMPLETED, {});
  // 하위 호환: 기존 배열 형식이면 오늘 날짜로 마이그레이션
  if (Array.isArray(all)) {
    return all as unknown as string[];
  }
  return all[dateStr] || [];
}

export function saveCompletedIds(ids: string[], date?: string): void {
  const dateStr = date || toLocalDateStr(new Date());
  let all = safeGet<Record<string, string[]>>(STORAGE_KEYS.COMPLETED, {});
  // 하위 호환: 기존 배열 형식이면 객체로 변환
  if (Array.isArray(all)) {
    all = {};
  }
  all[dateStr] = ids;
  safeSet(STORAGE_KEYS.COMPLETED, all);
}

export function clearCompletedIds(date?: string): void {
  const dateStr = date || toLocalDateStr(new Date());
  let all = safeGet<Record<string, string[]>>(STORAGE_KEYS.COMPLETED, {});
  if (Array.isArray(all)) {
    all = {};
  }
  all[dateStr] = [];
  safeSet(STORAGE_KEYS.COMPLETED, all);
}

// ── Settings ──

export function getSettings(): UserSettings {
  return safeGet<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: UserSettings): void {
  safeSet(STORAGE_KEYS.SETTINGS, settings);
}

// ── Pinned (고정 일정) ──

export function getPinned(): PinnedItem[] {
  return safeGet<PinnedItem[]>(STORAGE_KEYS.PINNED, []);
}

export function savePinned(items: PinnedItem[]): void {
  safeSet(STORAGE_KEYS.PINNED, items);
}

export function addPinned(item: PinnedItem): void {
  const items = getPinned();
  savePinned([...items, item]);
}

export function updatePinned(id: string, updates: Partial<Omit<PinnedItem, "id">>): void {
  const items = getPinned();
  savePinned(items.map((item) => (item.id === id ? { ...item, ...updates } : item)));
}

export function deletePinned(id: string): void {
  const items = getPinned();
  savePinned(items.filter((item) => item.id !== id));
}

// ── Deferred (이월) ──

export function getDeferred(): DeferredItem[] {
  return safeGet<DeferredItem[]>(STORAGE_KEYS.DEFERRED, []);
}

export function saveDeferred(items: DeferredItem[]): void {
  safeSet(STORAGE_KEYS.DEFERRED, items);
}

export function clearDeferred(): void {
  safeSet(STORAGE_KEYS.DEFERRED, []);
}

// ── Archive (보관함) ──

const MAX_ARCHIVE = 30;

export function getArchive(): ArchivedItem[] {
  return safeGet<ArchivedItem[]>(STORAGE_KEYS.ARCHIVE, []);
}

export function addToArchive(items: ArchivedItem[]): void {
  const existing = getArchive();
  const updated = [...items, ...existing].slice(0, MAX_ARCHIVE);
  safeSet(STORAGE_KEYS.ARCHIVE, updated);
}

export function removeFromArchive(id: string): ArchivedItem | undefined {
  const items = getArchive();
  const target = items.find((item) => item.id === id);
  if (target) {
    safeSet(STORAGE_KEYS.ARCHIVE, items.filter((item) => item.id !== id));
  }
  return target;
}
