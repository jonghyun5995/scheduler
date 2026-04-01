"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { motion } from "framer-motion";
import { ScheduleItem } from "@/lib/types";
import TimelineCard from "./TimelineCard";
import { useCurrentTime } from "@/hooks/useCurrentTime";

interface TimelineProps {
  items: ScheduleItem[];
  onReorder: (items: ScheduleItem[]) => void;
  completedIds: Set<string>;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Pick<ScheduleItem, "duration" | "category">>) => void;
}

function parseTime(timeStr: string): number {
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return -1;
  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const period = match[3]?.toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export default function Timeline({ items, onReorder, completedIds, onToggleComplete, onDelete, onUpdate }: TimelineProps) {
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 8 },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 200, tolerance: 5 },
  });
  const sensors = useSensors(pointerSensor, touchSensor);
  const { hours, minutes } = useCurrentTime();
  const currentMinutes = hours * 60 + minutes;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onReorder(arrayMove(items, oldIndex, newIndex));
  }

  if (items.length === 0) return null;

  // Find where to insert the "now" line
  let nowLineIndex = -1;
  for (let i = 0; i < items.length; i++) {
    const itemTime = parseTime(items[i].time);
    if (itemTime > currentMinutes) {
      nowLineIndex = i;
      break;
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
            >
              {index === nowLineIndex && (
                <div className="relative mb-3 flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  <div className="h-px flex-1 bg-red-400" />
                  <span className="text-xs font-medium text-red-500">지금</span>
                </div>
              )}
              <TimelineCard
                item={item}
                index={index}
                isCompleted={completedIds.has(item.id)}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onUpdate={onUpdate}
              />
            </motion.div>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
