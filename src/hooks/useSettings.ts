"use client";

import { useState, useCallback, useEffect } from "react";
import { UserSettings, DEFAULT_SETTINGS } from "@/lib/types";
import { getSettings, saveSettings } from "@/lib/storage";

export interface UseSettingsReturn {
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;
  /** 현재 시간과 설정을 고려한 실제 시작 시간 (HH:MM) */
  effectiveStartTime: string;
  /** 현재 시각이 활동 종료 시간을 지났는지 여부 */
  isPastActivityWindow: boolean;
}

export function useSettings(selectedDate?: Date): UseSettingsReturn {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      saveSettings(next);
      return next;
    });
  }, []);

  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  const startMin = settings.dayStartHour * 60;
  const endMin = settings.dayEndHour * 60;
  const currentTotalMin = currentHour * 60 + currentMin;

  // 미래 날짜를 보고 있으면 활동 시간이 지난 것으로 판단하지 않음
  const isViewingFutureDate = selectedDate
    ? selectedDate.toDateString() !== now.toDateString() && selectedDate > now
    : false;

  const isPastActivityWindow = isViewingFutureDate ? false : currentTotalMin >= endMin;

  // 활동 시간이 지났으면 설정된 시작 시간을 그대로 사용 (내일 일정용)
  // 미래 날짜거나 활동 시간 내라면 현재 시각과 시작 시간 중 늦은 쪽
  const effectiveStart = isPastActivityWindow
    ? startMin
    : isViewingFutureDate ? startMin : (currentTotalMin > startMin ? currentTotalMin : startMin);
  const h = Math.floor(effectiveStart / 60);
  const m = effectiveStart % 60;
  const effectiveStartTime = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

  return { settings, updateSettings, effectiveStartTime, isPastActivityWindow };
}
