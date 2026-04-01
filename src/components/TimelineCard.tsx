"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import { ScheduleItem, Category, CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/types";
import { Check, MoreHorizontal } from "lucide-react";

interface TimelineCardProps {
  item: ScheduleItem;
  index: number;
  isCompleted: boolean;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Pick<ScheduleItem, "duration" | "category">>) => void;
}

const DURATION_OPTIONS = [10, 15, 20, 30, 45, 60, 90, 120];
const ALL_CATEGORIES: Category[] = ["work", "study", "exercise", "meal", "social", "errand", "rest", "other"];

export default function TimelineCard({ item, index, isCompleted, onToggleComplete, onDelete, onUpdate }: TimelineCardProps) {
  const [showActions, setShowActions] = useState(false);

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
  const isFirst = index === 0 && !isCompleted;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${isDragging ? "z-50" : ""}`}
    >
      <div
        className={`group relative rounded-xl border p-4 transition-all duration-200
                    hover:shadow-md
                    ${isDragging ? "shadow-lg ring-2 ring-amber-200 dark:ring-amber-700" : "shadow-sm"}
                    ${isFirst
                      ? "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950"
                      : "border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900"
                    }
                    ${isCompleted ? "opacity-60" : ""}`}
      >
        <div
          {...attributes}
          {...listeners}
          className="flex cursor-grab items-center gap-4 active:cursor-grabbing"
        >
          {/* Checkbox */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(item.id);
            }}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors
              ${isCompleted
                ? "border-amber-500 bg-amber-500 text-white"
                : isFirst
                  ? "border-amber-300 hover:border-amber-400"
                  : "border-gray-300 hover:border-gray-400 dark:border-gray-600"
              }`}
          >
            {isCompleted && (
              <Check className="h-3 w-3" strokeWidth={3} />
            )}
          </button>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <h3 className={`font-semibold text-gray-900 dark:text-gray-100 break-keep ${isCompleted ? "line-through" : ""}`}>
              {item.task}
            </h3>
            {item.duration > 0 && (
              <div className="mt-0.5 flex items-center gap-2">
                <span className={`text-xs font-medium ${colors.text}`}>
                  {CATEGORY_LABELS[item.category] ?? "기타"}
                </span>
                <span className="text-xs text-gray-300 dark:text-gray-600">·</span>
                <span className="text-xs text-gray-400 dark:text-gray-500">{item.duration}분</span>
              </div>
            )}
          </div>

          {/* Time */}
          <div className="shrink-0 text-right">
            <p className={`text-sm font-semibold ${isFirst ? "text-amber-600 dark:text-amber-400" : "text-gray-700 dark:text-gray-300"}`}>
              {item.time}
            </p>
            {item.endTime && item.endTime !== item.time && (
              <p className="text-xs text-gray-400 dark:text-gray-500">{item.endTime}</p>
            )}
          </div>

          {/* Edit toggle button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowActions(!showActions);
            }}
            className="shrink-0 rounded-lg p-1.5 text-gray-300 opacity-0 transition-all
                       hover:bg-gray-100 hover:text-gray-500 group-hover:opacity-100
                       dark:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-400"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Action panel */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                {/* Duration adjustment */}
                <div className="flex items-center gap-1">
                  <span className="mr-1 text-xs text-gray-400">시간:</span>
                  {DURATION_OPTIONS.map((d) => (
                    <button
                      key={d}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate(item.id, { duration: d });
                      }}
                      className={`rounded-md px-2 py-1 text-xs transition-colors
                        ${item.duration === d
                          ? "bg-amber-100 font-medium text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                          : "bg-gray-50 text-gray-500 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                        }`}
                    >
                      {d >= 60 ? `${d / 60}h` : `${d}m`}
                    </button>
                  ))}
                </div>

                <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

                {/* Category change */}
                <div className="flex items-center gap-1">
                  <span className="mr-1 text-xs text-gray-400">분류:</span>
                  {ALL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdate(item.id, { category: cat });
                      }}
                      className={`rounded-md px-2 py-1 text-xs transition-colors
                        ${item.category === cat
                          ? `${CATEGORY_COLORS[cat].text} bg-opacity-20 font-medium ${CATEGORY_COLORS[cat].bg}`
                          : "bg-gray-50 text-gray-500 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                        }`}
                    >
                      {CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>

                <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />

                {/* Delete */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="rounded-md px-2 py-1 text-xs text-red-400 transition-colors hover:bg-red-50 hover:text-red-600
                             dark:hover:bg-red-950 dark:hover:text-red-400"
                >
                  삭제
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
