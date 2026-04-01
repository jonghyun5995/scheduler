"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { ScheduleItem, ScheduleResponse, ScheduleSummary, UserSettings, DEFAULT_SETTINGS } from "@/lib/types";
import { BuildPromptOptions } from "@/lib/prompt";
import { saveToHistory, getHistory, getCompletedIds, saveCompletedIds, clearCompletedIds } from "@/lib/storage";
import { toLocalDateStr } from "@/lib/date-utils";

export interface GenerateOptions {
  promptOptions?: BuildPromptOptions;
  availableMinutes?: number;
  onGenerated?: () => void;
}

interface UseScheduleReturn {
  schedule: ScheduleItem[];
  summary: ScheduleSummary | null;
  isLoading: boolean;
  error: string | null;
  completedIds: Set<string>;
  generate: (text: string, options?: GenerateOptions) => Promise<void>;
  reorder: (items: ScheduleItem[]) => void;
  deleteItem: (id: string) => void;
  updateItem: (id: string, updates: Partial<Pick<ScheduleItem, "duration" | "category">>) => void;
  toggleComplete: (id: string) => void;
  addItem: (item: ScheduleItem) => void;
  clearAll: () => void;
  loadFromHistory: (date: string) => boolean;
  setDayRange: (settings: UserSettings) => void;
}

function recalcTimes(items: ScheduleItem[]): ScheduleItem[] {
  if (items.length === 0) return items;

  // Keep the first item's start time, recalculate the rest
  let currentMin = parseTimeToMin(items[0].time);

  return items.map((item, i) => {
    if (i > 0) {
      currentMin = parseTimeToMin(items[i - 1].endTime) + 10; // 10min buffer
    }
    const startH = Math.floor(currentMin / 60);
    const startM = currentMin % 60;
    const endMin = currentMin + item.duration;
    const endH = Math.floor(endMin / 60);
    const endM = endMin % 60;

    return {
      ...item,
      time: `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`,
      endTime: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
    };
  });
}

function parseTimeToMin(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}


function createRecalcSummary(dayRangeRef: React.RefObject<{ start: number; end: number }>) {
  return (items: ScheduleItem[]): ScheduleSummary => {
    const totalMinutes = items.reduce((s, i) => s + i.duration, 0);
    const range = dayRangeRef.current;
    const availableMinutes = (range.end - range.start) * 60;
    return {
      totalMinutes,
      freeMinutes: Math.max(0, availableMinutes - totalMinutes),
      oneLiner: "오늘도 화이팅",
    };
  };
}

export function useSchedule(selectedDate?: Date): UseScheduleReturn {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [summary, setSummary] = useState<ScheduleSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const abortRef = useRef<AbortController | null>(null);
  const inputTextRef = useRef<string>("");
  const dayRangeRef = useRef({ start: DEFAULT_SETTINGS.dayStartHour, end: DEFAULT_SETTINGS.dayEndHour });
  const recalcSummary = useMemo(() => createRecalcSummary(dayRangeRef), []);

  const currentDateStr = selectedDate ? toLocalDateStr(selectedDate) : toLocalDateStr(new Date());
  const dateStrRef = useRef(currentDateStr);
  dateStrRef.current = currentDateStr;

  // Load completed IDs from localStorage on mount
  useEffect(() => {
    const saved = getCompletedIds(currentDateStr);
    if (saved.length > 0) {
      setCompletedIds(new Set(saved));
    }
  }, []);

  // Load today's schedule from history on mount
  useEffect(() => {
    const history = getHistory();
    const todayEntry = history.find((h) => h.date === currentDateStr);
    if (todayEntry) {
      setSchedule(todayEntry.schedule);
      setSummary(todayEntry.summary);
      inputTextRef.current = todayEntry.inputText;
    }
  }, []);

  const generate = useCallback(async (text: string, options?: GenerateOptions) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    inputTextRef.current = text;

    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, promptOptions: options?.promptOptions, availableMinutes: options?.availableMinutes }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "알 수 없는 오류가 발생했어요.");
        return;
      }

      const result = data as ScheduleResponse;
      setSchedule(result.schedule);
      setSummary(result.summary);

      // Save to localStorage
      saveToHistory(text, result.schedule, result.summary, dateStrRef.current);
      clearCompletedIds(dateStrRef.current);
      setCompletedIds(new Set());

      // 생성 완료 콜백 (이월 소비 등)
      options?.onGenerated?.();
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") return;
      setError("네트워크 오류가 발생했어요. 인터넷 연결을 확인해주세요.");
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }, []);

  const reorder = useCallback((items: ScheduleItem[]) => {
    const recalced = recalcTimes(items);
    setSchedule(recalced);
    setSummary(recalcSummary(recalced));
    if (inputTextRef.current) {
      saveToHistory(inputTextRef.current, recalced, recalcSummary(recalced), dateStrRef.current);
    }
  }, []);

  const deleteItem = useCallback((id: string) => {
    setSchedule((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      const recalced = recalcTimes(filtered);
      setSummary(recalcSummary(recalced));
      if (inputTextRef.current) {
        saveToHistory(inputTextRef.current, recalced, recalcSummary(recalced), dateStrRef.current);
      }
      return recalced;
    });
    setCompletedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      saveCompletedIds([...next], dateStrRef.current);
      return next;
    });
  }, []);

  const updateItem = useCallback((id: string, updates: Partial<Pick<ScheduleItem, "duration" | "category">>) => {
    setSchedule((prev) => {
      const updated = prev.map((item) => {
        if (item.id !== id) return item;

        const newItem = { ...item };
        if (updates.duration !== undefined) {
          newItem.duration = updates.duration;
        }
        if (updates.category !== undefined) {
          newItem.category = updates.category;
        }
        return newItem;
      });
      const recalced = recalcTimes(updated);
      setSummary(recalcSummary(recalced));
      if (inputTextRef.current) {
        saveToHistory(inputTextRef.current, recalced, recalcSummary(recalced), dateStrRef.current);
      }
      return recalced;
    });
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      saveCompletedIds([...next], dateStrRef.current);
      return next;
    });
  }, []);

  const addItem = useCallback((item: ScheduleItem) => {
    setSchedule((prev) => {
      const updated = [...prev, item];
      const recalced = recalcTimes(updated);
      setSummary(recalcSummary(recalced));
      if (inputTextRef.current) {
        saveToHistory(inputTextRef.current, recalced, recalcSummary(recalced), dateStrRef.current);
      }
      return recalced;
    });
  }, []);

  const setDayRange = useCallback((settings: UserSettings) => {
    dayRangeRef.current = { start: settings.dayStartHour, end: settings.dayEndHour };
    // 현재 schedule이 있으면 summary 재계산
    setSchedule((prev) => {
      if (prev.length > 0) {
        setSummary(recalcSummary(prev));
      }
      return prev;
    });
  }, [recalcSummary]);

  const clearAll = useCallback(() => {
    setSchedule([]);
    setSummary(null);
    clearCompletedIds(dateStrRef.current);
    setCompletedIds(new Set());
    if (inputTextRef.current) {
      saveToHistory(inputTextRef.current, [], null as unknown as ScheduleSummary, dateStrRef.current);
    }
  }, []);

  const loadFromHistory = useCallback((date: string): boolean => {
    const history = getHistory();
    const entry = history.find((h) => h.date === date);
    // 해당 날짜의 completedIds 로드
    const saved = getCompletedIds(date);
    setCompletedIds(new Set(saved));
    if (!entry) return false;
    setSchedule(entry.schedule);
    setSummary(entry.summary);
    inputTextRef.current = entry.inputText;
    return true;
  }, []);

  return { schedule, summary, isLoading, error, completedIds, generate, reorder, deleteItem, updateItem, toggleComplete, addItem, clearAll, loadFromHistory, setDayRange };
}
