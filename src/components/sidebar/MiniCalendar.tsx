"use client";

import { useCalendar } from "@/hooks/useCalendar";
import { getDaysInMonth, getWeekDays, getMonthName, toLocalDateStr } from "@/lib/date-utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MiniCalendarProps {
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
}

export default function MiniCalendar({ selectedDate, onDateSelect }: MiniCalendarProps) {
  const { currentYear, currentMonth, goNextMonth, goPrevMonth } = useCalendar();
  const days = getDaysInMonth(currentYear, currentMonth);
  const weekDays = getWeekDays();

  const selectedStr = selectedDate ? toLocalDateStr(selectedDate) : undefined;

  const handleDayClick = (day: typeof days[0]) => {
    if (!onDateSelect) return;
    const clickedDate = new Date(day.year, day.month, day.date);
    onDateSelect(clickedDate);
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
          {currentYear}년 {getMonthName(currentMonth)}
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={goPrevMonth}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={goNextMonth}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Week days */}
      <div className="mb-2 grid grid-cols-7 text-center text-xs font-medium text-gray-400 dark:text-gray-500">
        {weekDays.map((day) => (
          <div key={day} className="py-1">{day}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 text-center text-sm">
        {days.map((day, i) => {
          const dayDateStr = toLocalDateStr(new Date(day.year, day.month, day.date));
          const isSelected = selectedStr === dayDateStr && !day.isToday;

          return (
            <button
              key={i}
              onClick={() => handleDayClick(day)}
              className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm transition-colors
                ${day.isToday
                  ? "bg-amber-500 font-bold text-white"
                  : isSelected
                    ? "bg-amber-100 font-semibold text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                    : day.isCurrentMonth
                      ? "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                      : "text-gray-300 hover:bg-gray-50 dark:text-gray-600 dark:hover:bg-gray-800"
                }`}
            >
              {day.date}
            </button>
          );
        })}
      </div>
    </div>
  );
}
