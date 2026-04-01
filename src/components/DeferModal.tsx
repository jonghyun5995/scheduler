"use client";

import { useState, useEffect } from "react";
import { ScheduleItem, CATEGORY_LABELS } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";

interface DeferModalProps {
  isOpen: boolean;
  items: ScheduleItem[];
  onDefer: (items: ScheduleItem[]) => void;
  onArchive: (items: ScheduleItem[]) => void;
  onAddToToday?: (items: ScheduleItem[]) => void;
  onDismiss: () => void;
}

type Action = "today" | "defer" | "archive" | "done";

export default function DeferModal({ isOpen, items, onDefer, onArchive, onAddToToday, onDismiss }: DeferModalProps) {
  const [actions, setActions] = useState<Record<string, Action>>({});

  useEffect(() => {
    if (isOpen) {
      setActions(Object.fromEntries(items.map((item) => [item.id, "today" as Action])));
    }
  }, [isOpen, items]);

  const setAction = (id: string, action: Action) => {
    setActions((prev) => ({ ...prev, [id]: action }));
  };

  const handleConfirm = () => {
    const toToday = items.filter((item) => actions[item.id] === "today");
    const toDefer = items.filter((item) => actions[item.id] === "defer");
    const toArchive = items.filter((item) => actions[item.id] === "archive");

    if (toToday.length > 0 && onAddToToday) onAddToToday(toToday);
    if (toDefer.length > 0) onDefer(toDefer);
    if (toArchive.length > 0) onArchive(toArchive);
    onDismiss();
  };

  const actionOptions: { value: Action; label: string }[] = [
    { value: "today", label: "오늘로" },
    { value: "defer", label: "내일로" },
    { value: "archive", label: "보관" },
    { value: "done", label: "완료" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
          >
            <h2 className="mb-1 text-center text-lg font-bold text-gray-900 dark:text-gray-100">
              못 끝낸 일이 있어요
            </h2>
            <p className="mb-4 text-center text-sm text-gray-500 dark:text-gray-400">
              각 항목을 어떻게 할지 선택해주세요
            </p>

            <div className="mb-5 space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 dark:border-gray-800"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                        {item.task}
                      </p>
                      <p className="text-xs text-gray-400">
                        {CATEGORY_LABELS[item.category]} · {item.duration}분
                      </p>
                    </div>
                  </div>
                  <select
                    value={actions[item.id] ?? "today"}
                    onChange={(e) => setAction(item.id, e.target.value as Action)}
                    className="ml-2 shrink-0 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700
                               outline-none transition-colors focus:border-amber-400 focus:ring-1 focus:ring-amber-400
                               dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:focus:border-amber-500"
                  >
                    {actionOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={onDismiss}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                나중에
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-600"
              >
                확인
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
