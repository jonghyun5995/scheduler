"use client";

import { useState, useCallback, useEffect } from "react";
import { ScheduleItem, DeferredItem, ArchivedItem } from "@/lib/types";
import {
  getDeferred, saveDeferred, clearDeferred,
  getArchive, addToArchive, removeFromArchive,
  getHistory, getCompletedIds,
} from "@/lib/storage";
import { toLocalDateStr } from "@/lib/date-utils";

export interface UseDeferredReturn {
  /** 어제 미완료 항목 (이월 모달에 표시) */
  unfinishedItems: ScheduleItem[];
  /** 이월 모달 표시 여부 */
  showDeferModal: boolean;
  /** 내일로 이월할 항목들 */
  deferredItems: DeferredItem[];
  /** 보관함 항목들 */
  archivedItems: ArchivedItem[];
  /** 선택한 항목을 내일로 이월 */
  deferItems: (items: ScheduleItem[]) => void;
  /** 선택한 항목을 보관함에 저장 */
  archiveItems: (items: ScheduleItem[]) => void;
  /** 이월 모달 닫기 (감지 완료 처리) */
  dismissDeferModal: () => void;
  /** AI 생성 완료 후 이월 항목 소비 */
  consumeDeferred: () => void;
  /** 보관함에서 항목 제거 (오늘에 추가 시) */
  takeFromArchive: (id: string) => ArchivedItem | undefined;
  /** 보관함에서 항목 삭제 */
  deleteFromArchive: (id: string) => void;
  /** 현재 이월 항목을 prompt용으로 반환 */
  getDeferredForPrompt: () => DeferredItem[];
}

const DISMISS_KEY = "tuk_defer_dismissed";

export function useDeferred(): UseDeferredReturn {
  const [unfinishedItems, setUnfinishedItems] = useState<ScheduleItem[]>([]);
  const [showDeferModal, setShowDeferModal] = useState(false);
  const [deferredItems, setDeferredItems] = useState<DeferredItem[]>([]);
  const [archivedItems, setArchivedItems] = useState<ArchivedItem[]>([]);

  // 앱 시작 시: 이월/보관함 로드 + 미완료 감지
  useEffect(() => {
    setDeferredItems(getDeferred());
    setArchivedItems(getArchive());

    // 다음날 접속 감지: 마지막 히스토리 날짜가 오늘이 아닌 과거인지
    const history = getHistory();
    if (history.length === 0) return;

    const today = toLocalDateStr(new Date());
    const lastEntry = history[0];
    if (lastEntry.date >= today) return; // 오늘이거나 미래면 무시

    // 이미 이 세션에서 dismiss 했는지 확인
    const dismissed = sessionStorage.getItem(DISMISS_KEY);
    if (dismissed === today) return;

    // 어제(또는 과거) 히스토리에서 미완료 항목 추출
    const completedIds = new Set(getCompletedIds());
    const unfinished = lastEntry.schedule.filter((item) => !completedIds.has(item.id));

    if (unfinished.length > 0) {
      setUnfinishedItems(unfinished);
      setShowDeferModal(true);
    }
  }, []);

  const deferItems = useCallback((items: ScheduleItem[]) => {
    const today = toLocalDateStr(new Date());
    const newDeferred: DeferredItem[] = items.map((item) => ({
      id: `def_${Date.now()}_${item.id}`,
      task: item.task,
      category: item.category,
      duration: item.duration,
      originalDate: today,
      deferredAt: Date.now(),
    }));
    const updated = [...newDeferred, ...getDeferred()];
    saveDeferred(updated);
    setDeferredItems(updated);
  }, []);

  const archiveItems = useCallback((items: ScheduleItem[]) => {
    const newArchived: ArchivedItem[] = items.map((item) => ({
      id: `arc_${Date.now()}_${item.id}`,
      task: item.task,
      category: item.category,
      duration: item.duration,
      archivedAt: Date.now(),
    }));
    addToArchive(newArchived);
    setArchivedItems(getArchive());
  }, []);

  const dismissDeferModal = useCallback(() => {
    const today = toLocalDateStr(new Date());
    sessionStorage.setItem(DISMISS_KEY, today);
    setShowDeferModal(false);
    setUnfinishedItems([]);
  }, []);

  const consumeDeferred = useCallback(() => {
    clearDeferred();
    setDeferredItems([]);
  }, []);

  const takeFromArchive = useCallback((id: string): ArchivedItem | undefined => {
    const removed = removeFromArchive(id);
    if (removed) {
      setArchivedItems(getArchive());
    }
    return removed;
  }, []);

  const deleteFromArchive = useCallback((id: string) => {
    removeFromArchive(id);
    setArchivedItems(getArchive());
  }, []);

  const getDeferredForPrompt = useCallback((): DeferredItem[] => {
    return getDeferred();
  }, []);

  return {
    unfinishedItems,
    showDeferModal,
    deferredItems,
    archivedItems,
    deferItems,
    archiveItems,
    dismissDeferModal,
    consumeDeferred,
    takeFromArchive,
    deleteFromArchive,
    getDeferredForPrompt,
  };
}
