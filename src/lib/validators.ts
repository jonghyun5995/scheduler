import { Category, ScheduleItem, ScheduleResponse } from "./types";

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
    emoji: String(item.emoji ?? "📌"),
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

  return {
    schedule,
    summary: { totalMinutes, freeMinutes },
  };
}

export function validateInput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return "할 일을 입력해주세요.";
  if (trimmed.length > 2000) return "2000자 이내로 입력해주세요.";
  return null;
}
