"use client";

import AppLogo from "@/components/sidebar/AppLogo";
import WeeklyPinned from "@/components/sidebar/WeeklyPinned";
import ArchiveList from "@/components/sidebar/ArchiveList";
import CompletedList from "@/components/sidebar/CompletedList";
import { PinnedItem, ArchivedItem, ScheduleItem } from "@/lib/types";

interface LeftSidebarProps {
  pinnedItems: PinnedItem[];
  onAddPinned: (item: Omit<PinnedItem, "id">) => void;
  onUpdatePinned: (id: string, updates: Partial<Omit<PinnedItem, "id">>) => void;
  onDeletePinned: (id: string) => void;
  archivedItems: ArchivedItem[];
  onAddToToday: (id: string) => void;
  onDeleteArchive: (id: string) => void;
  completedItems: ScheduleItem[];
}

export default function LeftSidebar({
  pinnedItems, onAddPinned, onUpdatePinned, onDeletePinned,
  archivedItems, onAddToToday, onDeleteArchive,
  completedItems,
}: LeftSidebarProps) {
  return (
    <div>
      <AppLogo />
      <WeeklyPinned
        items={pinnedItems}
        onAdd={onAddPinned}
        onUpdate={onUpdatePinned}
        onDelete={onDeletePinned}
      />
      <ArchiveList items={archivedItems} onAddToToday={onAddToToday} onDelete={onDeleteArchive} />
      <CompletedList items={completedItems} />
    </div>
  );
}
