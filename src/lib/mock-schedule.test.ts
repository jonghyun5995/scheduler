import { describe, it, expect } from "vitest";
import {
  splitSegments,
  classify,
  estimateDuration,
  cleanTaskName,
  parseFixedStartMin,
  generateMockSchedule,
} from "./mock-schedule";

describe("splitSegments", () => {
  it("쉼표로 분리", () => {
    const result = splitSegments("운동, 점심 먹기, 공부");
    expect(result).toEqual(["운동", "점심 먹기", "공부"]);
  });

  it("숫자 내 쉼표는 보존", () => {
    const result = splitSegments("1,000원짜리 커피 사기, 공부");
    expect(result.some(s => s.includes("1,000"))).toBe(true);
    expect(result).toHaveLength(2);
  });

  it("줄바꿈으로 분리", () => {
    const result = splitSegments("운동\n점심 먹기\n공부");
    expect(result).toEqual(["운동", "점심 먹기", "공부"]);
  });

  it("문장 종결(다.)로 분리", () => {
    const result = splitSegments("메시지를 보낸다. 공부를 한다.");
    expect(result.length).toBeGreaterThanOrEqual(2);
  });

  it("짧은 세그먼트(2자 이하)는 필터링", () => {
    const result = splitSegments("운동, 아, 공부");
    expect(result).toEqual(["운동", "공부"]);
  });
});

describe("classify", () => {
  it("운동 키워드 → exercise", () => {
    expect(classify("아침 러닝").category).toBe("exercise");
  });

  it("미팅 → work", () => {
    expect(classify("팀 미팅").category).toBe("work");
  });

  it("점심 → meal", () => {
    expect(classify("점심 먹기").category).toBe("meal");
  });

  it("공부 → study", () => {
    expect(classify("영어 공부").category).toBe("study");
  });

  it("친구 → social", () => {
    expect(classify("친구 만남").category).toBe("social");
  });

  it("알 수 없는 키워드 → other", () => {
    expect(classify("뭔가 하기").category).toBe("other");
  });
});

describe("estimateDuration", () => {
  it("'3시간' → 180분", () => {
    expect(estimateDuration("집중 코딩 3시간")).toBe(180);
  });

  it("'30분' → 30분", () => {
    expect(estimateDuration("러닝 30분")).toBe(30);
  });

  it("'간단히' 수식어 → 15분", () => {
    expect(estimateDuration("간단히 메모")).toBe(15);
  });

  it("'대충' 수식어 → 15분", () => {
    expect(estimateDuration("대충 정리")).toBe(15);
  });

  it("'정리해둔다' 수식어 → 25분", () => {
    expect(estimateDuration("문서 정리해둔다")).toBe(25);
  });

  it("운동 카테고리 기본값 → 60분", () => {
    expect(estimateDuration("헬스장 운동")).toBe(60);
  });

  it("식사 카테고리 기본값 → 40분", () => {
    expect(estimateDuration("점심 식사")).toBe(40);
  });

  it("알 수 없는 활동 → 30분", () => {
    expect(estimateDuration("뭔가 하기")).toBe(30);
  });
});

describe("cleanTaskName", () => {
  it("'오늘은 우선' 접두어 제거", () => {
    expect(cleanTaskName("오늘은 우선 코딩")).toBe("코딩");
  });

  it("'3시간' 제거 ('시'는 보존)", () => {
    expect(cleanTaskName("3시간 코딩")).toBe("코딩");
  });

  it("'10시 미팅'에서 '10시'는 보존", () => {
    const result = cleanTaskName("10시 미팅");
    expect(result).toContain("10시");
    expect(result).toContain("미팅");
  });

  it("'30분' 제거", () => {
    expect(cleanTaskName("30분 러닝")).toBe("러닝");
  });

  it("'오후' 접두어 제거", () => {
    expect(cleanTaskName("오후 2시 미팅")).toContain("2시 미팅");
  });

  it("25자로 제한", () => {
    const longInput = "아주 긴 작업 이름이 들어간 아주 매우 아주아주 아주아주아주 긴 태스크";
    expect(cleanTaskName(longInput).length).toBeLessThanOrEqual(25);
  });

  it("조사 제거 (끝의 을/를/에서/에/도/고/해서)", () => {
    expect(cleanTaskName("카페에서")).toBe("카페");
  });
});

describe("parseFixedStartMin", () => {
  it("'10시 미팅' → 600분", () => {
    expect(parseFixedStartMin("10시 미팅")).toBe(600);
  });

  it("'10시반' → 630분", () => {
    expect(parseFixedStartMin("10시반 미팅")).toBe(630);
  });

  it("'오후 2시' → 840분 (14:00)", () => {
    expect(parseFixedStartMin("오후 2시 미팅")).toBe(840);
  });

  it("'오후 2시 30분' → 870분 (14:30)", () => {
    expect(parseFixedStartMin("오후 2시 30분 회의")).toBe(870);
  });

  it("'오전 9시' → 540분 (09:00)", () => {
    expect(parseFixedStartMin("오전 9시 회의")).toBe(540);
  });

  it("미명시 '2시' → 오후로 추정 (840분)", () => {
    expect(parseFixedStartMin("2시 미팅")).toBe(840);
  });

  it("미명시 '8시' → 그대로 8시 (480분)", () => {
    expect(parseFixedStartMin("8시 조깅")).toBe(480);
  });

  it("시간 표현 없으면 undefined", () => {
    expect(parseFixedStartMin("운동하기")).toBeUndefined();
  });
});

describe("generateMockSchedule 통합", () => {
  it("쉼표 구분 입력을 올바르게 분리", () => {
    const result = generateMockSchedule("운동, 점심 먹기, 공부", 9);
    expect(result.schedule.length).toBe(3);
  });

  it("활동 사이에 10분 여유가 있음", () => {
    const result = generateMockSchedule("운동, 점심 먹기, 공부", 9);
    for (let i = 0; i < result.schedule.length - 1; i++) {
      const endMin = parseInt(result.schedule[i].endTime.split(":")[0]) * 60 +
        parseInt(result.schedule[i].endTime.split(":")[1]);
      const nextStart = parseInt(result.schedule[i + 1].time.split(":")[0]) * 60 +
        parseInt(result.schedule[i + 1].time.split(":")[1]);
      expect(nextStart - endMin).toBeGreaterThanOrEqual(10);
    }
  });

  it("고정 시간 항목이 올바른 위치에 배치됨", () => {
    const result = generateMockSchedule("공부, 오후 2시 미팅, 운동", 9);
    const meeting = result.schedule.find(s => s.task.includes("미팅"));
    expect(meeting).toBeDefined();
    expect(meeting!.time).toBe("14:00");
  });

  it("다양한 카테고리가 분류됨", () => {
    const result = generateMockSchedule("러닝, 점심 먹기, 영어 공부, 친구 만남", 9);
    const categories = new Set(result.schedule.map(s => s.category));
    expect(categories.size).toBeGreaterThanOrEqual(3);
  });

  it("수식어가 있으면 짧은 시간 배분", () => {
    const result = generateMockSchedule("간단히 메모, 대충 정리", 9);
    for (const item of result.schedule) {
      expect(item.duration).toBeLessThanOrEqual(15);
    }
  });

  it("totalMinutes가 정확히 계산됨", () => {
    const result = generateMockSchedule("운동, 점심 먹기", 9);
    const sumDuration = result.schedule.reduce((s, i) => s + i.duration, 0);
    expect(result.summary.totalMinutes).toBe(sumDuration);
  });
});
