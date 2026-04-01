"use client";

import { PinnedItem, CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

interface PinnedCardProps {
  item: PinnedItem;
  onEdit: (item: PinnedItem) => void;
  onDelete: (id: string) => void;
}

export default function PinnedCard({ item, onEdit, onDelete }: PinnedCardProps) {
  const colors = CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.other;
  const daysText = item.days.map((d) => DAY_LABELS[d]).join("/");
  const durationText = item.duration ? ` · ${item.duration}분` : "";

  return (
    <div className="group rounded-xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{item.title}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${colors.text} ${colors.bg} border ${colors.border}`}>
          {CATEGORY_LABELS[item.category]}
        </span>
      </div>
      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
        매주 {daysText} {item.time}{durationText}
      </p>
      {item.description && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
      )}
      <div className="mt-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={() => onEdit(item)}
          className="text-xs text-gray-400 hover:text-amber-500"
        >
          수정
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="text-xs text-gray-400 hover:text-red-500"
        >
          삭제
        </button>
      </div>
    </div>
  );
}
