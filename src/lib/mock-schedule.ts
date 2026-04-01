/**
 * Mock 스케줄 생성기 — USE_MOCK=true일 때 AI 대신 사용
 *
 * 처리 흐름:
 * text → 구분자 분리 → classify + estimateDuration + cleanTaskName
 *      → fixedStartMin 파싱 → fixed/floating 인터리빙 → 시간 배치
 */

interface MockScheduleItem {
  time: string;
  endTime: string;
  task: string;
  category: string;
  duration: number;
}

interface MockScheduleResult {
  schedule: MockScheduleItem[];
  summary: { totalMinutes: number; freeMinutes: number; oneLiner: string };
}

const SHORT_MODIFIERS = ["간단히", "대충", "조금", "잠깐", "간략히", "1~2줄", "메모"];
const MEDIUM_MODIFIERS = ["정리해둔다", "써본다", "해둔다", "적어둔다"];

const CATEGORY_RULES: { keywords: string[]; category: string }[] = [
  { keywords: ["운동", "헬스", "러닝", "산책", "스트레칭", "요가", "필라테스"], category: "exercise" },
  { keywords: ["미팅", "회의"], category: "work" },
  { keywords: ["업무", "보고", "정리", "메시지", "안내", "공유", "문구", "작성", "보내", "다듬", "발송", "코딩", "개발", "플랫폼", "마무리", "QA", "테스트", "PRD"], category: "work" },
  { keywords: ["점심", "저녁밥", "아침밥", "식사", "밥", "먹"], category: "meal" },
  { keywords: ["독서", "책", "공부", "스터디", "강의"], category: "study" },
  { keywords: ["캡스톤", "아이디어", "실험", "메모", "생각", "기획", "리서치"], category: "study" },
  { keywords: ["장보기", "마트", "쇼핑", "외출"], category: "errand" },
  { keywords: ["모임", "약속", "만남", "친구"], category: "social" },
  { keywords: ["휴식", "낮잠", "쉬"], category: "rest" },
  { keywords: ["커피", "카페"], category: "meal" },
];

const CATEGORY_DURATION_DEFAULTS: Record<string, number> = {
  exercise: 60, meal: 40, study: 45, work: 30,
  social: 60, rest: 30, errand: 40, other: 30,
};

export function classify(task: string): { category: string } {
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some(kw => task.includes(kw))) {
      return { category: rule.category };
    }
  }
  return { category: "other" };
}

export function estimateDuration(segment: string): number {
  const hourMatch = segment.match(/(\d+)\s*시간/);
  if (hourMatch) return parseInt(hourMatch[1]) * 60;
  const minMatch = segment.match(/(\d+)\s*분/);
  if (minMatch) return Math.max(5, parseInt(minMatch[1]));

  if (SHORT_MODIFIERS.some(m => segment.includes(m))) return 15;
  if (MEDIUM_MODIFIERS.some(m => segment.includes(m))) return 25;

  const { category } = classify(segment);
  return CATEGORY_DURATION_DEFAULTS[category] ?? 30;
}

export function cleanTaskName(segment: string): string {
  return segment
    // 접속어/부사 제거
    .replace(/^(오늘은?\s*우선\s*|그리고\s*|시간\s*되면\s*|그런\s*다음\s*|그\s*다음엔?\s*|또\s*|마지막으로\s*)/g, "")
    // 시간 표현 제거
    .replace(/\d+\s*시간\s*/g, "")
    .replace(/(\d+)\s*분\s*/g, "")
    .replace(/^(오전|오후)\s*/g, "")
    // 수식절 제거 — "~으로 하고 있는", "~으로 하고있는"
    .replace(/\S*으로\s*하고\s*있는\s*/g, " ")
    // 조건절 제거 — "~들은 완성이되면 각각", "~은 완성이 되면"
    .replace(/\S*[은는이가]?\s*완성이?\s*되면\s*(각각\s*)?/g, "")
    // 목표 시간 표현 제거 — "은 목표가 8시쯤에 가는거야"
    .replace(/[은는이가]?\s*목표가?\s*\d+시[쯤경]?에?\s*(가는|하는|하러)[거거]?/g, "")
    // 어미/조사 제거
    .replace(/(을|를|에서|에|도|고|해서|해야해|싶어|거야|해야돼|야)\s*$/g, "")
    .replace(/도\s+(마무리|진행|완료|시작)/g, " $1")
    // 조사 정리
    .replace(/를\s*작성해주는\s*/g, " ")
    .replace(/한테\s*전달해주고\s*/g, " 전달")
    .replace(/를\s*만들고\s*/g, " 작성 및 ")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 25);
}

export function parseFixedStartMin(segment: string): number | undefined {
  const fixedMatch = segment.match(/(오전|오후)?\s*(\d{1,2})시\s*(?:쯤|쯤에|경|경에)?\s*(?:반|(\d{1,2})분)?/);
  if (!fixedMatch) return undefined;

  let h = parseInt(fixedMatch[2]);
  if (h < 0 || h > 23) return undefined;

  const ampm = fixedMatch[1];
  if (ampm === "오후" && h <= 12) {
    h = h === 12 ? 12 : h + 12;
  } else if (!ampm && h >= 1 && h <= 9) {
    // 오전/오후 미명시 1~9시 → 저녁/오후로 추정 (일반적 생활 패턴)
    h += 12;
  }

  const m = fixedMatch[0].includes("반") ? 30 : (fixedMatch[3] ? parseInt(fixedMatch[3]) : 0);
  return h * 60 + Math.min(59, m);
}

export function splitSegments(text: string): string[] {
  const protected_ = text.replace(/(\d),(\d)/g, "$1\u200B$2");
  return protected_
    .split(/\n+|,\s*|(?<=다)\.\s*|(?<=요)\.\s*|(?<=해)\.\s*|(?<=어)\.\s*|(?<=야)\.\s*|(?<=지)\.\s*|(?<=\.\s)/)
    .map(s => s.trim().replace(/\.$/, "").replace(/\u200B/g, ","))
    .filter(s => s.length >= 2);
}

interface ParsedTask {
  task: string;
  category: string;
  duration: number;
  fixedStartMin?: number;
}

export function generateMockSchedule(text: string, nowHour?: number, startTime?: string): MockScheduleResult {
  const segments = splitSegments(text);

  const parsed: ParsedTask[] = segments.map(seg => {
    const { category } = classify(seg);
    const duration = estimateDuration(seg);
    const task = cleanTaskName(seg) || seg.slice(0, 25);
    const fixedStartMin = parseFixedStartMin(seg);
    return { task, category, duration, fixedStartMin };
  });

  let hour: number;
  if (startTime) {
    const [h] = startTime.split(":").map(Number);
    hour = h;
  } else {
    hour = nowHour ?? new Date().getHours();
  }
  if (hour < 7) hour = 9;
  let currentMinute = hour * 60;

  const fixed = parsed.filter(p => p.fixedStartMin !== undefined).sort((a, b) => a.fixedStartMin! - b.fixedStartMin!);
  const floating = parsed.filter(p => p.fixedStartMin === undefined);

  const allTasks: ParsedTask[] = [];
  let floatingIdx = 0;

  for (const f of fixed) {
    const fixedStart = f.fixedStartMin!;
    while (floatingIdx < floating.length && currentMinute + floating[floatingIdx].duration + 10 <= fixedStart) {
      allTasks.push(floating[floatingIdx]);
      currentMinute += floating[floatingIdx].duration + 10;
      floatingIdx++;
    }
    allTasks.push(f);
    currentMinute = Math.max(currentMinute, fixedStart) + f.duration + 10;
  }
  while (floatingIdx < floating.length) {
    allTasks.push(floating[floatingIdx]);
    floatingIdx++;
  }

  let scheduleMinute = hour * 60;
  const schedule = allTasks.map((item) => {
    if (item.fixedStartMin !== undefined) {
      scheduleMinute = Math.max(scheduleMinute, item.fixedStartMin);
    }
    const startH = Math.floor(scheduleMinute / 60);
    const startM = scheduleMinute % 60;
    const endMinute = scheduleMinute + item.duration;
    const endH = Math.floor(endMinute / 60);
    const endM = endMinute % 60;
    scheduleMinute = endMinute + 10;

    return {
      time: `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`,
      endTime: `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`,
      task: item.task,
      category: item.category,
      duration: item.duration,
    };
  });

  const totalMinutes = schedule.reduce((s, i) => s + i.duration, 0);
  return {
    schedule,
    summary: { totalMinutes, freeMinutes: Math.max(0, 480 - totalMinutes), oneLiner: "오늘도 화이팅" },
  };
}
