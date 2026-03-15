"use client";

import { useState, useCallback, useRef } from "react";
import { ScheduleItem, ScheduleResponse, ScheduleSummary } from "@/lib/types";

interface UseScheduleReturn {
  schedule: ScheduleItem[];
  summary: ScheduleSummary | null;
  isLoading: boolean;
  error: string | null;
  generate: (text: string) => Promise<void>;
  reorder: (items: ScheduleItem[]) => void;
}

export function useSchedule(): UseScheduleReturn {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [summary, setSummary] = useState<ScheduleSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const generate = useCallback(async (text: string) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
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
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") return;
      setError("네트워크 오류가 발생했어요. 인터넷 연결을 확인해주세요.");
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  }, []);

  const reorder = useCallback((items: ScheduleItem[]) => {
    setSchedule(items);
  }, []);

  return { schedule, summary, isLoading, error, generate, reorder };
}
