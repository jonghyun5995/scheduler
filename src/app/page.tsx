"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useSchedule } from "@/hooks/useSchedule";
import { useSettings } from "@/hooks/useSettings";
import { usePinned } from "@/hooks/usePinned";
import { useDeferred } from "@/hooks/useDeferred";
import { ONBOARDING_EXAMPLES } from "@/lib/mock-data";
import { toLocalDateStr } from "@/lib/date-utils";
import { ScheduleItem } from "@/lib/types";
import DashboardShell from "@/components/layout/DashboardShell";
import LeftSidebar from "@/components/layout/LeftSidebar";
import RightSidebar from "@/components/layout/RightSidebar";
import DayHeader from "@/components/main/DayHeader";
import ScheduleInputModal from "@/components/main/ScheduleInputModal";
import ActionBar from "@/components/main/ActionBar";
import Timeline from "@/components/Timeline";
import Summary from "@/components/Summary";
import Skeleton from "@/components/Skeleton";
import SettingsModal from "@/components/SettingsModal";
import DeferModal from "@/components/DeferModal";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [dateOffset, setDateOffset] = useState(0);

  const currentDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dateOffset);
    return d;
  }, [dateOffset]);
  const isToday = dateOffset === 0;

  const { schedule, summary, isLoading, error, completedIds, generate, reorder, deleteItem, updateItem, toggleComplete, addItem, clearAll, loadFromHistory, setDayRange } = useSchedule(currentDate);
  const { settings, updateSettings, effectiveStartTime, isPastActivityWindow } = useSettings(currentDate);
  const { pinnedItems, todayPinned, add: addPinned, update: updatePinned, remove: removePinned } = usePinned(currentDate);
  const { unfinishedItems, showDeferModal, archivedItems, deferItems, archiveItems, dismissDeferModal, consumeDeferred, takeFromArchive, deleteFromArchive, getDeferredForPrompt } = useDeferred();

  const hasResult = schedule.length > 0;
  const completedCount = completedIds.size;

  // settings 변경 시 summary 재계산
  useEffect(() => {
    setDayRange(settings);
  }, [settings, setDayRange]);

  // 날짜 변경 시 해당 날짜의 히스토리 로드 (없으면 빈 상태)
  useEffect(() => {
    const dateStr = toLocalDateStr(currentDate);
    const found = loadFromHistory(dateStr);
    if (!found) {
      clearAll();
    }
  }, [dateOffset, loadFromHistory, clearAll]);

  const handleSubmit = useCallback(
    (text: string, forTomorrow?: boolean) => {
      const deferred = getDeferredForPrompt();

      // 활동 시간 지났고 "지금부터 짜기" 선택 시: 현재 시각~자정
      const now = new Date();
      const currentTimeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      let startTime = (isPastActivityWindow && !forTomorrow)
        ? currentTimeStr
        : effectiveStartTime;
      let endHour = (isPastActivityWindow && !forTomorrow)
        ? 24
        : settings.dayEndHour;

      // 고정 일정에 맞춰 활동 시간 자동 조정
      if (todayPinned.length > 0) {
        for (const pinned of todayPinned) {
          const pinnedH = parseInt(pinned.time.split(":")[0], 10);
          const pinnedM = parseInt(pinned.time.split(":")[1], 10);
          const pinnedEndMin = pinnedH * 60 + pinnedM + (pinned.duration || 60);
          const pinnedEndHour = Math.ceil(pinnedEndMin / 60);

          // 고정 일정이 활동시간 뒤에 있으면 endHour 확장
          if (pinnedEndHour > endHour) {
            endHour = Math.min(24, pinnedEndHour);
          }

          // 고정 일정이 시작시간 전에 있으면 startTime 조정
          const startMin = parseInt(startTime.split(":")[0], 10) * 60 + parseInt(startTime.split(":")[1], 10);
          const pinnedStartMin = pinnedH * 60 + pinnedM;
          if (pinnedStartMin < startMin) {
            startTime = pinned.time;
          }
        }
      }

      const availableMinutes = (endHour - parseInt(startTime.split(":")[0], 10)) * 60
        - parseInt(startTime.split(":")[1], 10);

      generate(text, {
        promptOptions: {
          pinnedItems: todayPinned,
          deferredItems: deferred.map((d) => ({
            task: d.task,
            category: d.category,
            duration: d.duration,
          })),
          // startTime,
          // endHour,
        },
        availableMinutes: Math.max(0, availableMinutes),
        onGenerated: () => {
          consumeDeferred();
          setIsModalOpen(false);
        },
      });
    },
    [generate, todayPinned, effectiveStartTime, settings.dayEndHour, getDeferredForPrompt, consumeDeferred, isPastActivityWindow]
  );

  const handleRegenerate = useCallback(() => {
    if (inputText.trim()) {
      handleSubmit(inputText.trim());
    }
  }, [handleSubmit, inputText]);

  const handleAddToToday = useCallback((archiveId: string) => {
    const removed = takeFromArchive(archiveId);
    if (removed) {
      const newItem: ScheduleItem = {
        id: `arc_today_${Date.now()}`,
        time: "00:00",
        endTime: "00:00",
        task: removed.task,
        category: removed.category,
        duration: removed.duration,
      };
      addItem(newItem);
    }
  }, [takeFromArchive, addItem]);

  const completedItems = useMemo(
    () => schedule.filter((item) => completedIds.has(item.id)),
    [schedule, completedIds]
  );

  const handleDateSelect = useCallback((date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(date);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    setDateOffset(diffDays);
  }, []);

  const left = (
    <LeftSidebar
      pinnedItems={pinnedItems}
      onAddPinned={addPinned}
      onUpdatePinned={updatePinned}
      onDeletePinned={removePinned}
      archivedItems={archivedItems}
      onAddToToday={handleAddToToday}
      onDeleteArchive={deleteFromArchive}
      completedItems={completedItems}
    />
  );

  const right = (
    <RightSidebar
      settings={settings}
      onOpenSettings={() => setIsSettingsOpen(true)}
      selectedDate={currentDate}
      onDateSelect={handleDateSelect}
    />
  );

  const center = (
    <div>
      <DayHeader
        currentDate={currentDate}
        onPrevDay={() => setDateOffset((d) => d - 1)}
        onNextDay={() => setDateOffset((d) => d + 1)}
        onAddClick={() => setIsModalOpen(true)}
      />

      {/* Error */}
      <AnimatePresence>
        {error && !isModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600
                       dark:border-red-900 dark:bg-red-950 dark:text-red-400"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading */}
      {isLoading && <Skeleton />}

      {/* Results */}
      <AnimatePresence>
        {hasResult && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {summary && (
              <Summary
                summary={summary}
                taskCount={schedule.length}
                completedCount={completedCount}
                categories={schedule.map((s) => s.category)}
                onAddGoal={() => setIsModalOpen(true)}
              />
            )}

            <ActionBar
              items={schedule}
              onRegenerate={handleRegenerate}
              onClearAll={clearAll}
              isLoading={isLoading}
            />

            <Timeline
              items={schedule}
              onReorder={reorder}
              completedIds={completedIds}
              onToggleComplete={toggleComplete}
              onDelete={deleteItem}
              onUpdate={updateItem}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state with onboarding */}
      {!hasResult && !isLoading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            오늘 할 일을 툭 던져보세요
          </h3>
          <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
            자유롭게 적으면 AI가 최적의 하루를 만들어드려요
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {ONBOARDING_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                onClick={() => {
                  setInputText(ex.text);
                  setIsModalOpen(true);
                }}
                className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-600
                           transition-all hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700
                           active:scale-95
                           dark:border-gray-700 dark:text-gray-400 dark:hover:border-amber-600
                           dark:hover:bg-amber-950 dark:hover:text-amber-400"
              >
                {ex.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-5 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-amber-600 active:scale-95"
          >
            직접 입력하기
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="mt-10 text-center text-xs text-gray-300 dark:text-gray-700">
        툭 — Powered by Gemini
      </div>

      {/* Input Modal */}
      <ScheduleInputModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        error={error}
        text={inputText}
        setText={setInputText}
        isPastActivityWindow={isPastActivityWindow}
        activityWindowLabel={`${settings.dayStartHour}시 ~ ${settings.dayEndHour}시`}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={updateSettings}
      />

      {/* Defer Modal */}
      <DeferModal
        isOpen={showDeferModal}
        items={unfinishedItems}
        onDefer={deferItems}
        onArchive={archiveItems}
        onAddToToday={(items) => {
          items.forEach((item) => {
            addItem({
              ...item,
              id: `defer_today_${Date.now()}_${item.id}`,
              time: "00:00",
              endTime: "00:00",
            });
          });
        }}
        onDismiss={dismissDeferModal}
      />
    </div>
  );

  return (
    <DashboardShell
      left={left}
      center={center}
      right={right}
    />
  );
}
