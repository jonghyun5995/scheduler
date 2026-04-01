import { describe, it, expect } from "vitest";
import { validateQuality, QualityWarning, enforcePinnedItems } from "./validators";
import { ScheduleItem } from "./types";

function makeItem(overrides: Partial<ScheduleItem> & { task: string }): ScheduleItem {
  return {
    id: "test-1",
    time: "14:00",
    endTime: "14:30",
    category: "work",
    duration: 30,
    ...overrides,
  };
}

describe("validateQuality", () => {
  it("task 이름이 30자 초과이면 long_task_name 경고", () => {
    const schedule = [
      makeItem({ task: "Problem Room 초대 메시지 정리해서 보내고 설명도 조금 다듬어둔다" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "long_task_name")).toBe(true);
  });

  it("task 이름이 30자 이하이면 long_task_name 경고 없음", () => {
    const schedule = [
      makeItem({ task: "PR 메시지 발송 및 안내" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "long_task_name")).toBe(false);
  });

  it("3개 이상 항목의 duration이 모두 동일하면 uniform_duration 경고", () => {
    const schedule = [
      makeItem({ task: "작업 1", duration: 60, time: "14:00", endTime: "15:00" }),
      makeItem({ task: "작업 2", duration: 60, time: "15:00", endTime: "16:00" }),
      makeItem({ task: "작업 3", duration: 60, time: "16:00", endTime: "17:00" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "uniform_duration")).toBe(true);
  });

  it("duration이 다양하면 uniform_duration 경고 없음", () => {
    const schedule = [
      makeItem({ task: "작업 1", duration: 30, time: "14:00", endTime: "14:30" }),
      makeItem({ task: "작업 2", duration: 15, time: "14:40", endTime: "14:55" }),
      makeItem({ task: "작업 3", duration: 45, time: "15:05", endTime: "15:50" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "uniform_duration")).toBe(false);
  });

  it("활동 사이 여유 시간 없으면 no_buffer 경고", () => {
    const schedule = [
      makeItem({ task: "작업 1", time: "14:00", endTime: "15:00" }),
      makeItem({ task: "작업 2", time: "15:00", endTime: "16:00" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "no_buffer")).toBe(true);
  });

  it("활동 사이 여유 있으면 no_buffer 경고 없음", () => {
    const schedule = [
      makeItem({ task: "작업 1", time: "14:00", endTime: "14:30" }),
      makeItem({ task: "작업 2", time: "14:40", endTime: "15:10" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "no_buffer")).toBe(false);
  });

  it("4개 이상 항목의 카테고리가 모두 동일하면 uniform_category 경고", () => {
    const schedule = [
      makeItem({ task: "작업 1", category: "work", time: "14:00", endTime: "14:30" }),
      makeItem({ task: "작업 2", category: "work", time: "14:40", endTime: "15:10" }),
      makeItem({ task: "작업 3", category: "work", time: "15:20", endTime: "15:50" }),
      makeItem({ task: "작업 4", category: "work", time: "16:00", endTime: "16:30" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "uniform_category")).toBe(true);
  });

  it("카테고리가 다양하면 uniform_category 경고 없음", () => {
    const schedule = [
      makeItem({ task: "작업 1", category: "work", time: "14:00", endTime: "14:30" }),
      makeItem({ task: "작업 2", category: "study", time: "14:40", endTime: "15:10" }),
      makeItem({ task: "작업 3", category: "work", time: "15:20", endTime: "15:50" }),
      makeItem({ task: "작업 4", category: "meal", time: "16:00", endTime: "16:30" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "uniform_category")).toBe(false);
  });

  it("3개 이상 항목의 평균 duration이 55분 초과이면 inflated_total 경고", () => {
    const schedule = [
      makeItem({ task: "작업 1", duration: 60, time: "14:00", endTime: "15:00" }),
      makeItem({ task: "작업 2", duration: 60, time: "15:10", endTime: "16:10" }),
      makeItem({ task: "작업 3", duration: 90, time: "16:20", endTime: "17:50" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.some(w => w.type === "inflated_total")).toBe(true);
  });

  it("좋은 품질의 스케줄은 경고 없음", () => {
    const schedule = [
      makeItem({ task: "PR 메시지 발송", category: "work", duration: 30, time: "14:00", endTime: "14:30" }),
      makeItem({ task: "캡스톤 문구 작성", category: "work", duration: 15, time: "14:40", endTime: "14:55" }),
      makeItem({ task: "아이디어 메모", category: "study", duration: 15, time: "15:05", endTime: "15:20" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings).toHaveLength(0);
  });

  it("input_coverage: 키워드 50% 초과 미반영 시 경고", () => {
    const schedule = [
      makeItem({ task: "아침 운동" }),
    ];
    const warnings = validateQuality(schedule, {
      inputText: "바이브코딩으로 플랫폼을 마무리하고 QA도 돌리고 PRD도 만들어",
    });
    expect(warnings.some(w => w.type === "input_coverage")).toBe(true);
  });

  it("input_coverage: 키워드 잘 반영되면 경고 없음", () => {
    const schedule = [
      makeItem({ task: "바이브코딩 플랫폼 마무리" }),
      makeItem({ task: "QA 테스트" }),
      makeItem({ task: "PRD 작성" }),
    ];
    const warnings = validateQuality(schedule, {
      inputText: "바이브코딩으로 플랫폼 마무리하고 QA도 돌리고 PRD도 만들어",
    });
    expect(warnings.some(w => w.type === "input_coverage")).toBe(false);
  });

  it("나쁜 품질의 스케줄은 경고 3개 이상", () => {
    const schedule = [
      makeItem({ task: "Problem Room 초대 메시지 정리해서 보내고 설명도 조금 다듬어둔다", category: "work", duration: 60, time: "14:00", endTime: "15:00" }),
      makeItem({ task: "참여한 사람들이 써보고 단톡방에 피드백 남길 수 있게 안내도 한다", category: "work", duration: 60, time: "15:00", endTime: "16:00" }),
      makeItem({ task: "캡스톤 관련 지원 문구도 1~2줄 정도로 간단히 써본다", category: "work", duration: 60, time: "16:00", endTime: "17:00" }),
      makeItem({ task: "바이브코딩 관련해서 생각하고 있는 플랫폼 아이디어 대충 메모해둔다", category: "work", duration: 60, time: "17:00", endTime: "18:00" }),
    ];
    const warnings = validateQuality(schedule);
    expect(warnings.length).toBeGreaterThanOrEqual(3);
  });
});

describe("enforcePinnedItems", () => {
  it("고정 일정 21:00을 AI가 18:00에 배치해도 21:00으로 삽입", () => {
    const schedule = [
      makeItem({ task: "코딩", time: "14:00", endTime: "15:00", duration: 60 }),
      makeItem({ task: "운동", time: "18:00", endTime: "19:00", duration: 60, category: "exercise" }),
    ];
    const pinned = [
      { title: "운동", time: "21:00", duration: 60, category: "exercise", description: "헬스장" },
    ];
    const result = enforcePinnedItems(schedule, pinned);
    expect(result.some(i => i.time === "21:00" && i.task === "운동")).toBe(true);
    // 18:00 코딩은 고정 일정과 안 겹치므로 유지
    expect(result.some(i => i.time === "14:00")).toBe(true);
    // 18:00 운동도 고정 일정과 안 겹치므로 유지
    expect(result.some(i => i.time === "18:00")).toBe(true);
  });

  it("고정 일정과 겹치는 AI 항목 제거 (부분 겹침)", () => {
    const schedule = [
      makeItem({ task: "코딩", time: "20:30", endTime: "21:30", duration: 60 }),
      makeItem({ task: "독서", time: "22:00", endTime: "23:00", duration: 60 }),
    ];
    const pinned = [
      { title: "운동", time: "21:00", duration: 60, category: "exercise", description: "헬스장" },
    ];
    const result = enforcePinnedItems(schedule, pinned);
    // 20:30-21:30은 21:00-22:00과 겹치므로 제거
    expect(result.some(i => i.task === "코딩")).toBe(false);
    // 22:00-23:00은 겹치지 않으므로 유지
    expect(result.some(i => i.task === "독서")).toBe(true);
    // 고정 일정 삽입
    expect(result.some(i => i.time === "21:00" && i.task === "운동")).toBe(true);
  });

  it("고정 일정 없으면 원본 그대로 반환", () => {
    const schedule = [
      makeItem({ task: "코딩", time: "14:00", endTime: "15:00" }),
    ];
    const result = enforcePinnedItems(schedule, []);
    expect(result).toEqual(schedule);
  });

  it("결과가 시간순으로 정렬됨", () => {
    const schedule = [
      makeItem({ task: "코딩", time: "14:00", endTime: "15:00", duration: 60 }),
    ];
    const pinned = [
      { title: "운동", time: "09:00", duration: 60, category: "exercise", description: "아침 운동" },
    ];
    const result = enforcePinnedItems(schedule, pinned);
    expect(result[0].time).toBe("09:00");
    expect(result[1].time).toBe("14:00");
  });
});
