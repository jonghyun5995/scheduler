"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import InputArea from "@/components/InputArea";
import { SAMPLE_INPUT_TEXT } from "@/lib/mock-data";
import { X, Clock, Sun, AlertCircle } from "lucide-react";

interface ScheduleInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (text: string, forTomorrow?: boolean) => void;
  isLoading: boolean;
  error?: string | null;
  text: string;
  setText: (text: string) => void;
  isPastActivityWindow?: boolean;
  activityWindowLabel?: string;
}

export default function ScheduleInputModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  error,
  text,
  setText,
  isPastActivityWindow,
  activityWindowLabel,
}: ScheduleInputModalProps) {
  const [showLateConfirm, setShowLateConfirm] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        if (showLateConfirm) {
          setShowLateConfirm(false);
        } else {
          onClose();
        }
      }
    },
    [onClose, showLateConfirm, isLoading]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  useEffect(() => {
    if (!isOpen) setShowLateConfirm(false);
  }, [isOpen]);

  const checkLateAndSubmit = useCallback(
    (inputText: string, forTomorrow?: boolean) => {
      if (forTomorrow) {
        onSubmit(inputText, true);
        return;
      }
      const now = new Date();
      const hour = now.getHours();
      const remainingMinutes = (24 - hour) * 60 - now.getMinutes();
      // 남은 시간이 2시간 미만이고 입력이 충분히 길면 확인
      if (hour >= 22 || (hour >= 20 && remainingMinutes < 180 && inputText.length > 30)) {
        setShowLateConfirm(true);
        return;
      }
      onSubmit(inputText, false);
    },
    [onSubmit]
  );

  const handleFillExample = () => {
    setText(SAMPLE_INPUT_TEXT);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={isLoading ? undefined : onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                오늘 뭐 하실 거예요?
              </h2>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && !isLoading && (
              <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 dark:border-red-900 dark:bg-red-950">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              </div>
            )}

            {isPastActivityWindow && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950">
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                      오늘의 활동 시간이 지났어요
                    </p>
                    <p className="mt-0.5 text-xs text-amber-600 dark:text-amber-400">
                      활동 시간: {activityWindowLabel}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {showLateConfirm ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 dark:border-amber-800 dark:bg-amber-950">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                    <div>
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                        지금 시간이 늦어서 모든 일정을 소화하기 어려울 수 있어요.
                      </p>
                      <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                        그래도 일정 정리를 진행할까요?
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setShowLateConfirm(false); onSubmit(text.trim(), false); }}
                    disabled={isLoading}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5
                               text-sm font-semibold text-white transition-all hover:bg-amber-600 active:scale-[0.98]
                               disabled:opacity-50"
                  >
                    <Clock className="h-4 w-4" />
                    그래도 정리하기
                  </button>
                  <button
                    onClick={() => { setShowLateConfirm(false); onSubmit(text.trim(), true); }}
                    disabled={isLoading}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2.5
                               text-sm font-medium text-gray-600 transition-all hover:bg-gray-50 active:scale-[0.98]
                               dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800
                               disabled:opacity-50"
                  >
                    <Sun className="h-4 w-4" />
                    내일 일정으로 짜기
                  </button>
                </div>
              </div>
            ) : (
              <>
                <InputArea
                  onSubmit={isPastActivityWindow ? (t: string) => checkLateAndSubmit(t, false) : checkLateAndSubmit}
                  isLoading={isLoading}
                  text={text}
                  setText={setText}
                />

                {isPastActivityWindow && text.trim() && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => checkLateAndSubmit(text.trim(), true)}
                      disabled={isLoading}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5
                                 text-sm font-semibold text-white transition-all hover:bg-amber-600 active:scale-[0.98]
                                 disabled:opacity-50"
                    >
                      <Sun className="h-4 w-4" />
                      내일 일정으로 짜기
                    </button>
                    <button
                      onClick={() => checkLateAndSubmit(text.trim(), false)}
                      disabled={isLoading}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2.5
                                 text-sm font-medium text-gray-600 transition-all hover:bg-gray-50 active:scale-[0.98]
                                 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800
                                 disabled:opacity-50"
                    >
                      <Clock className="h-4 w-4" />
                      지금부터 짜기
                    </button>
                  </div>
                )}
              </>
            )}

            <button
              onClick={handleFillExample}
              disabled={isLoading}
              className="mt-3 w-full rounded-xl border border-dashed border-gray-200 px-4 py-2.5
                         text-sm text-gray-400 transition-all hover:border-amber-300 hover:text-amber-500
                         dark:border-gray-700 dark:hover:border-amber-600 dark:hover:text-amber-400"
            >
              예시로 채우기
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
