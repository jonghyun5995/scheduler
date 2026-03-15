"use client";

import { useSchedule } from "@/hooks/useSchedule";
import InputArea from "@/components/InputArea";
import Timeline from "@/components/Timeline";
import Summary from "@/components/Summary";
import Skeleton from "@/components/Skeleton";
import CopyButton from "@/components/CopyButton";
import ThemeToggle from "@/components/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { schedule, summary, isLoading, error, generate, reorder } = useSchedule();

  const hasResult = schedule.length > 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-10">
      {/* 헤더 */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            오늘 뭐 하실 거예요?
          </h1>
          <p className="mt-1.5 text-sm text-gray-400 dark:text-gray-500">
            할 일을 툭 던지면, AI가 하루를 짜드려요.
          </p>
        </div>
        <ThemeToggle />
      </div>

      {/* 입력 영역 */}
      <InputArea onSubmit={generate} isLoading={isLoading} />

      {/* 에러 메시지 */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600
                       dark:border-red-900 dark:bg-red-950 dark:text-red-400"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 로딩 스켈레톤 */}
      {isLoading && (
        <div className="mt-8">
          <Skeleton />
        </div>
      )}

      {/* 결과 영역 */}
      <AnimatePresence>
        {hasResult && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-8 space-y-4"
          >
            {/* 요약 + 액션 바 */}
            <div className="flex items-center justify-between">
              {summary && (
                <Summary summary={summary} taskCount={schedule.length} />
              )}
            </div>

            {/* 액션 버튼들 */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => generate(document.querySelector("textarea")?.value ?? "")}
                disabled={isLoading}
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5
                           text-sm text-gray-500 transition-all duration-200
                           hover:border-gray-300 hover:text-gray-700
                           dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-300"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                </svg>
                다시 짜기
              </button>
              <CopyButton items={schedule} />
            </div>

            {/* 타임라인 */}
            <Timeline items={schedule} onReorder={reorder} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 푸터 */}
      <div className="mt-auto pt-10 text-center text-xs text-gray-300 dark:text-gray-700">
        툭 — Powered by Gemini
      </div>
    </main>
  );
}
