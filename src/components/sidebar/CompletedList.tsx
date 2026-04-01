"use client";

import { ScheduleItem, CATEGORY_LABELS } from "@/lib/types";
import { CheckCircle2 } from "lucide-react";

interface CompletedListProps {
  items: ScheduleItem[];
}

export default function CompletedList({ items }: CompletedListProps) {
  if (items.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">완료</h2>
        <span className="text-sm text-gray-400">{items.length}개</span>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900/50"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-400 line-through dark:text-gray-500">
                {item.task}
              </p>
              <p className="text-xs text-gray-300 dark:text-gray-600">
                {CATEGORY_LABELS[item.category]} · {item.duration}분
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
