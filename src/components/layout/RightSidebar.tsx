"use client";

import UserProfile from "@/components/right/UserProfile";
import WeatherClock from "@/components/right/WeatherClock";
import MiniCalendar from "@/components/sidebar/MiniCalendar";
import { UserSettings } from "@/lib/types";
import { Settings } from "lucide-react";

interface RightSidebarProps {
  settings: UserSettings;
  onOpenSettings: () => void;
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
}

export default function RightSidebar({ settings, onOpenSettings, selectedDate, onDateSelect }: RightSidebarProps) {
  const formatHour = (h: number) => {
    if (h === 0 || h === 24) return "자정";
    if (h === 12) return "정오";
    return h < 12 ? `오전 ${h}시` : `오후 ${h - 12}시`;
  };

  return (
    <div>
      <UserProfile />
      <WeatherClock />

      {/* 활동 시간 설정 */}
      <button
        onClick={onOpenSettings}
        className="mb-6 w-full rounded-xl border border-gray-100 bg-white p-4 text-left shadow-sm transition-colors hover:border-amber-200 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-amber-700"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">활동 시간</span>
          <Settings className="h-4 w-4 text-gray-400" />
        </div>
        <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {formatHour(settings.dayStartHour)} ~ {formatHour(settings.dayEndHour)}
        </p>
      </button>

      <MiniCalendar selectedDate={selectedDate} onDateSelect={onDateSelect} />
    </div>
  );
}
