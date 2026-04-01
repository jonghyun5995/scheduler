import { describe, it, expect } from "vitest";
import { buildPrompt, extractKeywords } from "./prompt";

describe("buildPrompt", () => {
  it("includes current time and day", () => {
    const result = buildPrompt("오늘 할일");
    expect(result).toContain("현재 시간:");
    expect(result).toContain("요일");
    expect(result).toContain("오늘 할일");
  });

  it("includes pinned items section when provided", () => {
    const result = buildPrompt("할일", {
      pinnedItems: [
        { title: "팀 회의", time: "10:00", duration: 60, category: "work", description: "주간 회의" },
      ],
    });
    expect(result).toContain("오늘의 고정 일정");
    expect(result).toContain("팀 회의");
    expect(result).toContain("10:00");
    expect(result).toContain("60분");
  });

  it("omits pinned section when empty", () => {
    const result = buildPrompt("할일", { pinnedItems: [] });
    expect(result).not.toContain("오늘의 고정 일정");
  });

  it("includes deferred items section when provided", () => {
    const result = buildPrompt("할일", {
      deferredItems: [
        { task: "기획서 작성", category: "work", duration: 60 },
      ],
    });
    expect(result).toContain("어제 미완료 항목");
    expect(result).toContain("기획서 작성");
    expect(result).toContain("60분");
  });

  it("omits deferred section when empty", () => {
    const result = buildPrompt("할일", { deferredItems: [] });
    expect(result).not.toContain("어제 미완료 항목");
  });

  it("includes time range when provided", () => {
    const result = buildPrompt("할일", {
      startTime: "10:30",
      endHour: 18,
    });
    expect(result).toContain("활동 가능 시간: 10:30 ~ 18:00");
    expect(result).toContain("이 범위 내에서만 일정을 배치");
  });

  it("omits time range when endHour not provided", () => {
    const result = buildPrompt("할일", { startTime: "09:00" });
    expect(result).not.toContain("활동 가능 시간: 09:00 ~");
  });

  it("includes keyword echo section", () => {
    const result = buildPrompt("바이브코딩으로 플랫폼을 마무리해야해");
    expect(result).toContain("핵심 키워드:");
    expect(result).toContain("바이브코딩");
    expect(result).toContain("플랫폼");
    expect(result).toContain("마무리");
  });

  it("includes all sections together", () => {
    const result = buildPrompt("오후 코딩", {
      pinnedItems: [{ title: "회의", time: "10:00", category: "work", description: "" }],
      deferredItems: [{ task: "독서", category: "study", duration: 30 }],
      startTime: "09:00",
      endHour: 22,
    });
    expect(result).toContain("오늘의 고정 일정");
    expect(result).toContain("어제 미완료 항목");
    expect(result).toContain("활동 가능 시간: 09:00 ~ 22:00");
    expect(result).toContain("오후 코딩");
  });
});

describe("extractKeywords", () => {
  it("한국어 조사/어미를 제거하고 키워드 추출", () => {
    const keywords = extractKeywords("바이브코딩으로 플랫폼을 마무리해야해");
    expect(keywords).toContain("바이브코딩");
    expect(keywords).toContain("플랫폼");
    expect(keywords).toContain("마무리");
  });

  it("중복 제거", () => {
    const keywords = extractKeywords("코딩을 하고 코딩을 또 하고");
    const count = keywords.filter(k => k === "코딩").length;
    expect(count).toBe(1);
  });

  it("1자 단어 필터링", () => {
    const keywords = extractKeywords("나 오늘 할 일");
    expect(keywords).not.toContain("나");
    expect(keywords).not.toContain("할");
    expect(keywords).not.toContain("일");
    expect(keywords).toContain("오늘");
  });

  it("최대 15개까지만 반환", () => {
    const input = Array.from({ length: 20 }, (_, i) => `키워드${i}`).join(" ");
    const keywords = extractKeywords(input);
    expect(keywords.length).toBeLessThanOrEqual(15);
  });

  it("구두점 제거", () => {
    const keywords = extractKeywords("회의하고, 점심먹고! 코딩하자.");
    expect(keywords).toContain("회의");
    expect(keywords).toContain("점심먹");
    expect(keywords).toContain("코딩하자");
  });
});
