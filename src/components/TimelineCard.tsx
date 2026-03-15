"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import { ScheduleItem, CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";

interface TimelineCardProps {
  item: ScheduleItem;
  index: number;
}

export default function TimelineCard({ item, index }: TimelineCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const colors = CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.other;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3, ease: "easeOut" }}
      className={`relative flex items-stretch gap-4 ${isDragging ? "z-50 opacity-80" : ""}`}
    >
      {/* 타임라인 선 */}
      <div className="flex flex-col items-center">
        <div className={`h-3 w-3 rounded-full border-2 ${colors.border} ${colors.bg}`} />
        <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-700" />
      </div>

      {/* 카드 */}
      <div
        {...attributes}
        {...listeners}
        className={`mb-3 flex-1 cursor-grab rounded-xl border ${colors.border} ${colors.bg}
                     p-4 shadow-sm transition-shadow duration-200
                     hover:shadow-md active:cursor-grabbing
                     ${isDragging ? "shadow-lg ring-2 ring-gray-300 dark:ring-gray-600" : ""}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{item.emoji}</span>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {item.task}
              </h3>
              <div className="mt-0.5 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span>
                  {item.time} — {item.endTime}
                </span>
                <span className="text-gray-300 dark:text-gray-600">·</span>
                <span>{item.duration}분</span>
              </div>
            </div>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${colors.text} ${colors.bg} border ${colors.border}`}
          >
            {CATEGORY_LABELS[item.category] ?? "기타"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
