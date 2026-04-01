"use client";

import { useState } from "react";
import { PinnedItem } from "@/lib/types";
import PinnedCard from "./PinnedCard";
import PinnedModal from "@/components/PinnedModal";
import { Plus } from "lucide-react";

interface WeeklyPinnedProps {
  items: PinnedItem[];
  onAdd: (item: Omit<PinnedItem, "id">) => void;
  onUpdate: (id: string, updates: Partial<Omit<PinnedItem, "id">>) => void;
  onDelete: (id: string) => void;
}

export default function WeeklyPinned({ items, onAdd, onUpdate, onDelete }: WeeklyPinnedProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<PinnedItem | undefined>();

  const handleEdit = (item: PinnedItem) => {
    setEditItem(item);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditItem(undefined);
  };

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">주간 고정</h2>
        {items.length > 0 && (
          <span className="text-sm text-gray-400">{items.length}개</span>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mb-3 text-sm text-gray-400 dark:text-gray-500">
          고정 일정을 추가하면 매주 자동으로 반영돼요
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <PinnedCard
              key={item.id}
              item={item}
              onEdit={handleEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      <button
        onClick={() => {
          setEditItem(undefined);
          setIsModalOpen(true);
        }}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 py-3 text-sm text-gray-400 transition-colors hover:border-amber-300 hover:text-amber-500 dark:border-gray-700 dark:hover:border-amber-600 dark:hover:text-amber-400"
      >
        <Plus className="h-4 w-4" />
        새 고정 일정 추가
      </button>

      <PinnedModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSave={onAdd}
        editItem={editItem}
        onUpdate={onUpdate}
      />
    </div>
  );
}
