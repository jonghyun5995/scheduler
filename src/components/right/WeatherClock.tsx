"use client";

import { useCurrentTime } from "@/hooks/useCurrentTime";

export default function WeatherClock() {
  const { timeString, period } = useCurrentTime();

  return (
    <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          {timeString}
        </span>
        <span className="text-lg font-medium text-gray-400">{period}</span>
      </div>
      <div className="mt-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <span>맑음</span>
      </div>
    </div>
  );
}
