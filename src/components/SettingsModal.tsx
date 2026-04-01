"use client";

import { useState } from "react";
import { UserSettings } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSave: (updates: Partial<UserSettings>) => void;
}

const PRESETS = [
  { label: "아침형", start: 6, end: 15 },
  { label: "표준", start: 9, end: 18 },
  { label: "올빼미", start: 11, end: 24 },
] as const;

export default function SettingsModal({ isOpen, onClose, settings, onSave }: SettingsModalProps) {
  const [start, setStart] = useState(settings.dayStartHour);
  const [end, setEnd] = useState(settings.dayEndHour);

  const handlePreset = (preset: (typeof PRESETS)[number]) => {
    setStart(preset.start);
    setEnd(preset.end);
  };

  const handleSave = () => {
    const validEnd = Math.max(start + 1, end);
    onSave({ dayStartHour: start, dayEndHour: validEnd });
    onClose();
  };

  const formatHour = (h: number) => {
    if (h === 0 || h === 24) return "자정";
    if (h === 12) return "정오";
    return h < 12 ? `오전 ${h}시` : `오후 ${h - 12}시`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
          >
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100">
              활동 시간 설정
            </h2>

            {/* 프리셋 */}
            <div className="mb-5 flex gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handlePreset(preset)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-all
                    ${start === preset.start && end === preset.end
                      ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-400"
                      : "border-gray-200 text-gray-600 hover:border-amber-300 dark:border-gray-700 dark:text-gray-400"
                    }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* 시작 시간 */}
            <div className="mb-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                시작 시간: {formatHour(start)}
              </label>
              <input
                type="range"
                min={0}
                max={23}
                value={start}
                onChange={(e) => setStart(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {/* 종료 시간 */}
            <div className="mb-5">
              <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                종료 시간: {formatHour(end)}
              </label>
              <input
                type="range"
                min={1}
                max={24}
                value={end}
                onChange={(e) => setEnd(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            {/* 요약 */}
            <div className="mb-5 rounded-xl bg-gray-50 px-4 py-3 text-center text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
              하루 활동 시간: <span className="font-semibold text-gray-900 dark:text-gray-100">{end - start}시간</span>
              {" "}({formatHour(start)} ~ {formatHour(end)})
            </div>

            {/* 버튼 */}
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                취소
              </button>
              <button
                onClick={handleSave}
                className="flex-1 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-600"
              >
                저장
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
