export type Category =
  | "exercise"
  | "work"
  | "errand"
  | "study"
  | "social"
  | "rest"
  | "meal"
  | "other";

export interface ScheduleItem {
  id: string;
  time: string;
  endTime: string;
  task: string;
  category: Category;
  duration: number;
}

export interface ScheduleSummary {
  totalMinutes: number;
  freeMinutes: number;
  oneLiner?: string;
}

export interface ScheduleResponse {
  schedule: ScheduleItem[];
  summary: ScheduleSummary;
}

export interface ApiError {
  error: string;
  code: string;
}

export interface UserSettings {
  dayStartHour: number;
  dayEndHour: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  dayStartHour: 9,
  dayEndHour: 18,
};

export interface PinnedItem {
  id: string;
  title: string;
  days: number[]; // 0=일, 1=월, ..., 6=토
  time: string; // "HH:MM"
  duration?: number; // 분 단위
  category: Category;
  description: string;
}

export interface DeferredItem {
  id: string;
  task: string;
  category: Category;
  duration: number;
  originalDate: string; // YYYY-MM-DD
  deferredAt: number;
}

export interface ArchivedItem {
  id: string;
  task: string;
  category: Category;
  duration: number;
  archivedAt: number;
}

export const CATEGORY_COLORS: Record<Category, { bg: string; border: string; text: string }> = {
  exercise: { bg: "bg-emerald-50 dark:bg-emerald-950", border: "border-emerald-300 dark:border-emerald-700", text: "text-emerald-700 dark:text-emerald-300" },
  work: { bg: "bg-blue-50 dark:bg-blue-950", border: "border-blue-300 dark:border-blue-700", text: "text-blue-700 dark:text-blue-300" },
  errand: { bg: "bg-amber-50 dark:bg-amber-950", border: "border-amber-300 dark:border-amber-700", text: "text-amber-700 dark:text-amber-300" },
  study: { bg: "bg-violet-50 dark:bg-violet-950", border: "border-violet-300 dark:border-violet-700", text: "text-violet-700 dark:text-violet-300" },
  social: { bg: "bg-pink-50 dark:bg-pink-950", border: "border-pink-300 dark:border-pink-700", text: "text-pink-700 dark:text-pink-300" },
  rest: { bg: "bg-sky-50 dark:bg-sky-950", border: "border-sky-300 dark:border-sky-700", text: "text-sky-700 dark:text-sky-300" },
  meal: { bg: "bg-orange-50 dark:bg-orange-950", border: "border-orange-300 dark:border-orange-700", text: "text-orange-700 dark:text-orange-300" },
  other: { bg: "bg-gray-50 dark:bg-gray-900", border: "border-gray-300 dark:border-gray-700", text: "text-gray-700 dark:text-gray-300" },
};

export const CATEGORY_LABELS: Record<Category, string> = {
  exercise: "운동",
  work: "업무",
  errand: "외출/용무",
  study: "공부",
  social: "사교",
  rest: "휴식",
  meal: "식사",
  other: "기타",
};
