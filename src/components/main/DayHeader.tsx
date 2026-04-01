"use client";

import { formatKoreanDate, toLocalDateStr } from "@/lib/date-utils";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

interface DayHeaderProps {
  currentDate: Date;
  onPrevDay: () => void;
  onNextDay: () => void;
  onAddClick: () => void;
}

export default function DayHeader({ currentDate, onPrevDay, onNextDay, onAddClick }: DayHeaderProps) {
  const isToday = toLocalDateStr(new Date()) === toLocalDateStr(currentDate);

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            {isToday ? "오늘의 스케줄" : "스케줄"}
          </h1>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-lg font-semibold text-amber-500">
              {formatKoreanDate(currentDate)}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={onPrevDay}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={onNextDay}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={onAddClick}
          className="flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-amber-600 hover:shadow-lg active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          일정 등록하기
        </button>
      </div>
    </div>
  );
}
