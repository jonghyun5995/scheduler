"use client";

import { ArchivedItem, CATEGORY_LABELS } from "@/lib/types";
import { X } from "lucide-react";

interface ArchiveListProps {
  items: ArchivedItem[];
  onAddToToday: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ArchiveList({ items, onAddToToday, onDelete }: ArchiveListProps) {
  if (items.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">보관함</h2>
        <span className="text-sm text-gray-400">{items.length}개</span>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <button
              onClick={() => onDelete(item.id)}
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-gray-500 opacity-0 transition-opacity hover:bg-red-100 hover:text-red-500 group-hover:opacity-100 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-red-900 dark:hover:text-red-400"
            >
              <X className="h-3 w-3" />
            </button>
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-700 dark:text-gray-300">
                  {item.task}
                </p>
                <p className="text-xs text-gray-400">
                  {CATEGORY_LABELS[item.category]} · {item.duration}분
                </p>
              </div>
            </div>
            <button
              onClick={() => onAddToToday(item.id)}
              className="ml-2 shrink-0 rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-500 transition-all hover:border-amber-300 hover:text-amber-600 dark:border-gray-700 dark:text-gray-400 dark:hover:border-amber-600 dark:hover:text-amber-400"
            >
              오늘 추가
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
