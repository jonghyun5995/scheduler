"use client";

import CopyButton from "@/components/CopyButton";
import { ScheduleItem } from "@/lib/types";
import { RefreshCw, Trash2 } from "lucide-react";

interface ActionBarProps {
  items: ScheduleItem[];
  onRegenerate: () => void;
  onClearAll: () => void;
  isLoading: boolean;
}

export default function ActionBar({ items, onRegenerate, onClearAll, isLoading }: ActionBarProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onRegenerate}
        disabled={isLoading}
        className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5
                   text-sm text-gray-500 transition-all duration-200
                   hover:border-amber-300 hover:text-amber-600
                   dark:border-gray-700 dark:text-gray-400 dark:hover:border-amber-600 dark:hover:text-amber-400"
      >
        <RefreshCw className="h-4 w-4" />
        다시 짜기
      </button>
      <CopyButton items={items} />
      <button
        onClick={onClearAll}
        disabled={isLoading || items.length === 0}
        className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5
                   text-sm text-gray-500 transition-all duration-200
                   hover:border-red-300 hover:text-red-500
                   disabled:opacity-40
                   dark:border-gray-700 dark:text-gray-400 dark:hover:border-red-600 dark:hover:text-red-400"
      >
        <Trash2 className="h-4 w-4" />
        전체 삭제
      </button>
    </div>
  );
}
