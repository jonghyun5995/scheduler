import { describe, it, expect } from "vitest";
import { toLocalDateStr } from "./date-utils";

describe("toLocalDateStr", () => {
  it("자정 KST를 올바르게 변환", () => {
    expect(toLocalDateStr(new Date(2026, 2, 18))).toBe("2026-03-18");
  });

  it("zero-padding 적용", () => {
    expect(toLocalDateStr(new Date(2026, 0, 1))).toBe("2026-01-01");
  });

  it("12월 31일 처리", () => {
    expect(toLocalDateStr(new Date(2026, 11, 31))).toBe("2026-12-31");
  });

  it("한 자리 월/일에 패딩", () => {
    expect(toLocalDateStr(new Date(2026, 4, 5))).toBe("2026-05-05");
  });
});
