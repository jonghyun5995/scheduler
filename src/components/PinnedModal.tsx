"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Category, PinnedItem, CATEGORY_LABELS } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";

interface PinnedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<PinnedItem, "id">) => void;
  editItem?: PinnedItem;
  onUpdate?: (id: string, updates: Partial<Omit<PinnedItem, "id">>) => void;
}

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const CATEGORIES: Category[] = ["exercise", "work", "errand", "study", "social", "rest", "meal", "other"];

export default function PinnedModal({ isOpen, onClose, onSave, editItem, onUpdate }: PinnedModalProps) {
  const [title, setTitle] = useState("");
  const [days, setDays] = useState<number[]>([]);
  const [time, setTime] = useState("09:00");
  const [duration, setDuration] = useState(60);
  const [category, setCategory] = useState<Category>("work");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (isOpen) {
      setTitle(editItem?.title ?? "");
      setDays(editItem?.days ?? []);
      setTime(editItem?.time ?? "09:00");
      setDuration(editItem?.duration ?? 60);
      setCategory(editItem?.category ?? "work");
      setDescription(editItem?.description ?? "");
    }
  }, [isOpen, editItem]);

  const toggleDay = (day: number) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleSubmit = () => {
    if (!title.trim() || days.length === 0) return;

    const data = {
      title: title.trim(),
      days,
      time,
      duration,
      category,
      description: description.trim(),
    };

    if (editItem && onUpdate) {
      onUpdate(editItem.id, data);
    } else {
      onSave(data);
    }
    onClose();
  };

  if (typeof document === "undefined") return null;

  return createPortal(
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
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
          >
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100">
              {editItem ? "고정 일정 수정" : "새 고정 일정"}
            </h2>

            {/* 제목 */}
            <div className="mb-3">
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">제목</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 팀 주간 회의"
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-amber-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>

            {/* 요일 선택 */}
            <div className="mb-3">
              <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">반복 요일</label>
              <div className="flex gap-1.5">
                {DAY_LABELS.map((label, i) => (
                  <button
                    key={i}
                    onClick={() => toggleDay(i)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-all
                      ${days.includes(i)
                        ? "bg-amber-500 text-white"
                        : "border border-gray-200 text-gray-500 hover:border-amber-300 dark:border-gray-700 dark:text-gray-400"
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 시간 + 소요시간 */}
            <div className="mb-3 flex gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">시간</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-amber-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">소요시간 (분)</label>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(Math.max(5, Number(e.target.value)))}
                  min={5}
                  step={5}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-amber-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
            </div>

            {/* 카테고리 */}
            <div className="mb-3">
              <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">카테고리</label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all
                      ${category === cat
                        ? "bg-amber-500 text-white"
                        : "border border-gray-200 text-gray-500 hover:border-amber-300 dark:border-gray-700 dark:text-gray-400"
                      }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            {/* 설명 */}
            <div className="mb-5">
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-400">설명 (선택)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="예: 주간 업무 공유 및 이슈 논의"
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-amber-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              />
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
                onClick={handleSubmit}
                disabled={!title.trim() || days.length === 0}
                className="flex-1 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-600 disabled:opacity-40"
              >
                {editItem ? "수정" : "추가"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
