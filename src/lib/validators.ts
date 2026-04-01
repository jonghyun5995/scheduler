import { Category, ScheduleItem, ScheduleResponse } from "./types";
import { FixedScheduleInput, extractKeywords } from "./prompt";

const VALID_CATEGORIES: Category[] = [
  "exercise", "work", "errand", "study", "social", "rest", "meal", "other",
];

function isValidTime(time: string): boolean {
  const match = time.match(/^(\d{2}):(\d{2})$/);
  if (!match) return false;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

function sanitizeTime(time: string): string {
  if (isValidTime(time)) return time;
  const match = time.match(/(\d{1,2}):?(\d{2})?/);
  if (match) {
    const h = Math.min(23, Math.max(0, parseInt(match[1], 10)));
    const m = match[2] ? Math.min(59, Math.max(0, parseInt(match[2], 10))) : 0;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }
  return "00:00";
}

function sanitizeItem(item: Record<string, unknown>, index: number): ScheduleItem {
  const time = sanitizeTime(String(item.time ?? "00:00"));
  const endTime = sanitizeTime(String(item.endTime ?? item.time ?? "00:00"));
  const category = VALID_CATEGORIES.includes(item.category as Category)
    ? (item.category as Category)
    : "other";

  return {
    id: `item-${index}-${Date.now()}`,
    time,
    endTime,
    task: String(item.task ?? "할 일"),
    category,
    duration: Math.max(5, Number(item.duration) || 30),
  };
}

export function validateAndSanitize(data: unknown): ScheduleResponse {
  const obj = data as Record<string, unknown>;

  if (!obj || !Array.isArray(obj.schedule)) {
    throw new Error("Invalid response: missing schedule array");
  }

  if (obj.schedule.length === 0) {
    throw new Error("Empty schedule: AI could not parse tasks");
  }

  const schedule = (obj.schedule as Record<string, unknown>[]).map(sanitizeItem);

  schedule.sort((a, b) => a.time.localeCompare(b.time));

  const summary = obj.summary as Record<string, unknown> | undefined;
  const totalMinutes = Math.max(0, Number(summary?.totalMinutes) || schedule.reduce((s, i) => s + i.duration, 0));
  const freeMinutes = Math.max(0, Number(summary?.freeMinutes) || 0);
  const oneLiner = typeof summary?.oneLiner === "string" ? summary.oneLiner : undefined;

  return {
    schedule,
    summary: { totalMinutes, freeMinutes, ...(oneLiner && { oneLiner }) },
  };
}

export function validateInput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return "할 일을 입력해주세요.";
  if (trimmed.length > 2000) return "2000자 이내로 입력해주세요.";
  return null;
}

export interface QualityWarning {
  type: string;
  description: string;
}

export interface QualityOptions {
  availableMinutes?: number;
  inputLength?: number;
  inputText?: string;
}

function countSentences(text: string): number {
  const sentences = text
    .split(/[.!?\n~]|(?:해야해|하고 싶어|해야돼|할 거야|거야|싶어|해줘|할래|해야지|돌리고|마무리|전달)/)
    .map(s => s.trim())
    .filter(s => s.length >= 4);
  return Math.max(1, sentences.length);
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function validateQuality(schedule: ScheduleItem[], options?: QualityOptions): QualityWarning[] {
  const warnings: QualityWarning[] = [];

  // 1. task 이름이 너무 긴 항목 (30자 초과)
  const longNames = schedule.filter(item => item.task.length > 30);
  if (longNames.length > 0) {
    warnings.push({
      type: "long_task_name",
      description: `task 이름이 문장 그대로 복사됨 (${longNames.length}개 항목이 30자 초과)`,
    });
  }

  // 2. 모든 duration이 동일한 경우 (3개 이상일 때)
  if (schedule.length > 2) {
    const durations = schedule.map(i => i.duration);
    const uniqueDurations = new Set(durations);
    if (uniqueDurations.size === 1) {
      warnings.push({
        type: "uniform_duration",
        description: `모든 활동의 시간이 동일함 (${durations[0]}분)`,
      });
    }
  }

  // 3. 활동 간 여유 시간 없는 경우
  let noBufferCount = 0;
  for (let i = 0; i < schedule.length - 1; i++) {
    if (schedule[i].endTime === schedule[i + 1].time) {
      noBufferCount++;
    }
  }
  if (noBufferCount > 0 && schedule.length > 1) {
    warnings.push({
      type: "no_buffer",
      description: `활동 사이 여유 시간 없음 (${noBufferCount}곳)`,
    });
  }

  // 4. 모든 카테고리가 동일한 경우 (4개 이상일 때)
  if (schedule.length > 3) {
    const categories = new Set(schedule.map(i => i.category));
    if (categories.size === 1) {
      warnings.push({
        type: "uniform_category",
        description: `모든 카테고리가 동일함 (${schedule[0].category})`,
      });
    }
  }

  // 5. 시간 활용도 검증: 가용 시간의 30% 미만 사용 시 경고
  const totalMinutes = schedule.reduce((s, i) => s + i.duration, 0);
  if (options?.availableMinutes) {
    const utilization = totalMinutes / options.availableMinutes;
    if (utilization < 0.3 && schedule.length <= 5) {
      warnings.push({
        type: "low_utilization",
        description: `시간 활용도가 너무 낮습니다 (${Math.round(utilization * 100)}%, 30% 미만). 태스크 시간을 늘려주세요.`,
      });
    }
  }

  // 7. 입력 문장 수 대비 항목 수가 너무 적은 경우
  if (options?.inputText) {
    const sentenceCount = countSentences(options.inputText);
    if (sentenceCount >= 3 && schedule.length < sentenceCount * 0.6) {
      warnings.push({
        type: "too_few_items",
        description: `입력에 약 ${sentenceCount}개 활동이 있으나 ${schedule.length}개만 생성됨. 각 활동을 별도 태스크로 분리해주세요.`,
      });
    }
  } else if (options?.inputLength && options.inputLength > 50 && schedule.length <= 2) {
    warnings.push({
      type: "too_few_items",
      description: `입력(${options.inputLength}자)에 비해 항목이 너무 적습니다 (${schedule.length}개). 각 활동을 별도 태스크로 분리해주세요.`,
    });
  }

  // 8. 입력 키워드 커버리지 검증
  if (options?.inputText) {
    const keywords = extractKeywords(options.inputText);
    const outputText = schedule.map(i => i.task).join(" ");
    const missing = keywords.filter(kw => !outputText.includes(kw));
    if (keywords.length > 0 && missing.length / keywords.length > 0.5) {
      warnings.push({
        type: "input_coverage",
        description: `입력 키워드의 ${Math.round(missing.length / keywords.length * 100)}%가 출력에 미반영`,
      });
    }
  }

  // 9. raw_copy 감지 — task 이름이 입력 텍스트의 부분 문자열인 경우
  if (options?.inputText) {
    const rawCopyTasks = schedule.filter(item => {
      const taskName = item.task.trim();
      if (taskName.length < 10) return false;
      return options.inputText!.includes(taskName);
    });
    if (rawCopyTasks.length > 0) {
      warnings.push({
        type: "raw_copy",
        description: `${rawCopyTasks.length}개 task가 입력 문장을 그대로 복사함: ${rawCopyTasks.map(t => `"${t.task}"`).join(", ")}`,
      });
    }
  }

  // 10. 중복 태스크 감지
  for (let i = 0; i < schedule.length; i++) {
    for (let j = i + 1; j < schedule.length; j++) {
      const a = schedule[i], b = schedule[j];
      if (a.category !== b.category) continue;
      const aName = a.task.trim(), bName = b.task.trim();
      const isSubstring = aName.includes(bName) || bName.includes(aName);
      const distance = levenshteinDistance(aName, bName);
      const maxLen = Math.max(aName.length, bName.length);
      const isSimilar = maxLen > 0 && distance / maxLen < 0.3;
      if (isSubstring || isSimilar) {
        warnings.push({
          type: "duplicate_task",
          description: `중복 태스크 감지: "${a.task}" ↔ "${b.task}" (같은 ${a.category} 카테고리)`,
        });
        break;
      }
    }
    if (warnings.some(w => w.type === "duplicate_task")) break;
  }

  // 11. 비현실적 duration 감지 — 단일 태스크 180분 이상 또는 총 시간의 50% 이상
  const extremeTasks = schedule.filter(item => item.duration >= 180);
  if (extremeTasks.length > 0) {
    warnings.push({
      type: "extreme_duration",
      description: `비현실적 소요시간: ${extremeTasks.map(t => `"${t.task}" ${t.duration}분`).join(", ")}`,
    });
  }
  if (schedule.length >= 2) {
    const dominant = schedule.find(item => item.duration / totalMinutes > 0.5);
    if (dominant) {
      warnings.push({
        type: "extreme_duration",
        description: `"${dominant.task}"이(가) 전체 시간의 ${Math.round(dominant.duration / totalMinutes * 100)}%를 차지함`,
      });
    }
  }

  // 6. 총 시간이 비현실적으로 큰 경우 (항목 수 대비)
  const avgMinutes = totalMinutes / schedule.length;
  if (schedule.length >= 3 && avgMinutes > 55) {
    warnings.push({
      type: "inflated_total",
      description: `평균 활동 시간이 과다함 (평균 ${Math.round(avgMinutes)}분)`,
    });
  }

  return warnings;
}

export function enforcePinnedItems(
  schedule: ScheduleItem[],
  pinnedItems: FixedScheduleInput[]
): ScheduleItem[] {
  if (!pinnedItems?.length) return schedule;

  // 1. 각 고정 일정의 시간 범위 계산
  const pinnedRanges = pinnedItems.map(p => {
    const [h, m] = p.time.split(":").map(Number);
    const startMin = h * 60 + m;
    const endMin = startMin + (p.duration || 60);
    return { ...p, startMin, endMin };
  });

  // 2. AI 출력에서 고정 일정 시간대와 겹치는 항목 제거
  const filtered = schedule.filter(item => {
    const [ih, im] = item.time.split(":").map(Number);
    const [eh, em] = item.endTime.split(":").map(Number);
    const itemStart = ih * 60 + im;
    const itemEnd = eh * 60 + em;
    return !pinnedRanges.some(p => !(itemEnd <= p.startMin || itemStart >= p.endMin));
  });

  // 3. 고정 일정을 ScheduleItem으로 변환하여 삽입
  const pinnedScheduleItems: ScheduleItem[] = pinnedRanges.map((p, i) => {
    const endH = Math.floor(p.endMin / 60);
    const endM = p.endMin % 60;
    return {
      id: `pinned-${i}-${Date.now()}`,
      time: p.time,
      endTime: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
      task: p.title,
      category: p.category as Category,
      duration: p.duration || 60,
    };
  });

  // 4. 병합 후 시간순 정렬
  return [...filtered, ...pinnedScheduleItems].sort((a, b) => a.time.localeCompare(b.time));
}
