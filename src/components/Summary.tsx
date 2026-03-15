"use client";

import { motion } from "framer-motion";
import { ScheduleSummary } from "@/lib/types";

interface SummaryProps {
  summary: ScheduleSummary;
  taskCount: number;
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

export default function Summary({ summary, taskCount }: SummaryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-5 py-4
                 dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="flex items-center gap-6 text-sm">
        <div>
          <span className="text-gray-400 dark:text-gray-500">할 일</span>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{taskCount}개</p>
        </div>
        <div className="h-8 w-px bg-gray-200 dark:bg-gray-700" />
        <div>
          <span className="text-gray-400 dark:text-gray-500">활동 시간</span>
          <p className="font-semibold text-gray-900 dark:text-gray-100">
            {formatTime(summary.totalMinutes)}
          </p>
        </div>
        <div className="h-8 w-px bg-gray-200 dark:bg-gray-700" />
        <div>
          <span className="text-gray-400 dark:text-gray-500">여유 시간</span>
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatTime(summary.freeMinutes)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
