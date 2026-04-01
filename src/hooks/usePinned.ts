"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { PinnedItem, Category } from "@/lib/types";
import { getPinned, addPinned, updatePinned, deletePinned } from "@/lib/storage";
import { FixedScheduleInput } from "@/lib/prompt";

export interface UsePinnedReturn {
  pinnedItems: PinnedItem[];
  todayPinned: FixedScheduleInput[];
  add: (item: Omit<PinnedItem, "id">) => void;
  update: (id: string, updates: Partial<Omit<PinnedItem, "id">>) => void;
  remove: (id: string) => void;
}

export function usePinned(selectedDate?: Date): UsePinnedReturn {
  const [pinnedItems, setPinnedItems] = useState<PinnedItem[]>([]);

  useEffect(() => {
    setPinnedItems(getPinned());
  }, []);

  const todayPinned = useMemo((): FixedScheduleInput[] => {
    const targetDate = selectedDate || new Date();
    const targetDow = targetDate.getDay();
    return pinnedItems
      .filter((item) => item.days.includes(targetDow))
      .map((item) => ({
        title: item.title,
        time: item.time,
        duration: item.duration,
        category: item.category,
        description: item.description,
      }));
  }, [pinnedItems, selectedDate]);

  const add = useCallback((item: Omit<PinnedItem, "id">) => {
    const newItem: PinnedItem = { ...item, id: `pin_${Date.now()}` };
    addPinned(newItem);
    setPinnedItems((prev) => [...prev, newItem]);
  }, []);

  const update = useCallback((id: string, updates: Partial<Omit<PinnedItem, "id">>) => {
    updatePinned(id, updates);
    setPinnedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  const remove = useCallback((id: string) => {
    deletePinned(id);
    setPinnedItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { pinnedItems, todayPinned, add, update, remove };
}
