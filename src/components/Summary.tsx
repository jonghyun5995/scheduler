"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ScheduleSummary, Category } from "@/lib/types";

interface SummaryProps {
  summary: ScheduleSummary;
  taskCount: number;
  completedCount: number;
  categories?: Category[];
  onAddGoal?: () => void;
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

function getSmartSuggestion(categories: Category[], freeMinutes: number): string | null {
  const catSet = new Set(categories);
  const suggestions: { missing: Category; message: string; minTime: number }[] = [
    { missing: "exercise", message: "오늘 아직 움직이지 않았네요 — 산책 어때요?", minTime: 15 },
    { missing: "rest", message: "하루 종일 바빴네요 — 잠깐 쉬어가는 건 어때요?", minTime: 10 },
    { missing: "study", message: "여유가 있으니 읽고 싶던 글 읽어보는 건 어때요?", minTime: 20 },
  ];

  // meal이 1개 이하
  const mealCount = categories.filter((c) => c === "meal").length;
  if (mealCount <= 1 && freeMinutes >= 15) {
    suggestions.push({ missing: "meal", message: "간식 시간은 어때요?", minTime: 15 });
  }

  for (const s of suggestions) {
    if (!catSet.has(s.missing) && freeMinutes >= s.minTime) {
      return s.message;
    }
  }
  return null;
}

export default function Summary({ summary, taskCount, completedCount, categories, onAddGoal }: SummaryProps) {
  const progress = taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0;
  const allDone = completedCount === taskCount && taskCount > 0;
  const suggestion = allDone && summary.freeMinutes > 0 && categories
    ? getSmartSuggestion(categories, summary.freeMinutes)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm
                 dark:border-gray-800 dark:bg-gray-900"
    >
      {summary.oneLiner && (
        <p className="mb-3 text-sm font-medium text-gray-600 dark:text-gray-400">
          {summary.oneLiner}
        </p>
      )}
      <div className="flex items-center gap-5 text-sm">
        <div>
          <span className="text-gray-400 dark:text-gray-500">할 일</span>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{taskCount}개</p>
        </div>
        <div className="h-8 w-px bg-gray-100 dark:bg-gray-800" />
        <div>
          <span className="text-gray-400 dark:text-gray-500">활동</span>
          <p className="font-semibold text-gray-900 dark:text-gray-100">
            {formatTime(summary.totalMinutes)}
          </p>
        </div>
        <div className="h-8 w-px bg-gray-100 dark:bg-gray-800" />
        <div>
          <span className="text-gray-400 dark:text-gray-500">여유</span>
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatTime(summary.freeMinutes)}
          </p>
        </div>
        <div className="h-8 w-px bg-gray-100 dark:bg-gray-800" />
        <div>
          <span className="text-gray-400 dark:text-gray-500">진행</span>
          <p className="font-semibold text-amber-500">{progress}%</p>
        </div>
      </div>

      {/* 스마트 여유시간 프롬프트 */}
      <AnimatePresence>
        {allDone && summary.freeMinutes > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-lg border border-amber-100 bg-amber-50 p-3
                            dark:border-amber-900 dark:bg-amber-950">
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                모든 할 일을 완료했어요!
              </p>
              {suggestion && (
                <p className="mt-1 text-sm text-amber-600 dark:text-amber-400">
                  {formatTime(summary.freeMinutes)} 여유가 있어요. {suggestion}
                </p>
              )}
              {onAddGoal && (
                <button
                  onClick={onAddGoal}
                  className="mt-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white
                             transition-colors hover:bg-amber-600 active:scale-95"
                >
                  추가 목표 세우기
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
