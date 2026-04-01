export interface FixedScheduleInput {
  title: string;
  time: string;       // "10:00" 형식
  duration?: number;   // 분 단위
  category: string;
  description: string;
}

export interface DeferredPromptInput {
  task: string;
  category: string;
  duration: number;
}

export interface BuildPromptOptions {
  pinnedItems?: FixedScheduleInput[];
  deferredItems?: DeferredPromptInput[];
  /** 활동 시작 시간 "HH:MM" (현재 시간 고려한 effective) */
  startTime?: string;
  /** 활동 종료 시간 (시 단위, 예: 18) */
  endHour?: number;
}

export function extractKeywords(input: string): string[] {
  const suffixPattern = /(?:으로|에서|부터|까지|한테|에게|처럼|만큼|이라|라고|해야|해서|하고|하는|해야해|되면|이랑|으로서|이고|인데|해도|하면|해줘|에는|으로는|을|를|이|가|은|는|에|의|도|와|과|로|고)$/;

  const words = input
    .replace(/[,.!?\n]/g, " ")
    .split(/\s+/)
    .map(w => w.replace(suffixPattern, ""))
    .filter(w => w.length >= 2);

  return [...new Set(words)].slice(0, 15);
}

export function buildPrompt(userInput: string, options: BuildPromptOptions = {}): string {
  const { deferredItems } = options;

  const deferredSection = deferredItems && deferredItems.length > 0
    ? `\n## 어제 미완료 항목 (참고)\n\n아래는 어제 완료하지 못한 항목입니다. 오늘 할 일에 자연스럽게 포함하되, 새로 입력한 할 일과 균형을 맞추세요.\n\n${deferredItems.map(item => `- ${item.task} (${item.category}, ${item.duration}분)`).join("\n")}\n`
    : "";

  return `당신의 역할: 사용자 입력에서 할 일을 빠짐없이 추출하고, 최적의 실행 순서를 정하세요.
⚠️ 시간 배분은 하지 마세요. 순서와 내용만 집중하세요.
${deferredSection}

## 1단계: 활동 추출 (가장 중요)

입력에서 각각의 **실행 단위(action)**를 추출하세요.

판단 기준: "이 작업을 시작하고 끝내는 시점이 다른가?"
→ 다르면 반드시 별도 태스크로 분리하세요.

**최소 태스크 수 규칙**: 입력에 N개의 서로 다른 활동/동사가 있으면, 최소 N개 이상의 태스크를 생성하세요.
- 문장 구분자: "~해야해", "~하고 싶어", "~도 해야해", 마침표, 느낌표, "또," 등
- 예: 5개 활동이 언급되면 → 최소 5개 태스크

규칙:
- 같은 프로젝트라도 실행 시점이 다르면 → 분리
- "A하고 B도 한다" → 각각 별도 태스크
- 합칠 수 있는 경우: 연속 동작만 (메시지 작성+발송)
- "~해보고 결정" 같은 판단은 관련 활동에 포함
- "A 완성되면 B" → A와 B는 별도 태스크 (조건부 순서이지 같은 작업이 아님)

예시: "플랫폼 마무리하고 QA도 돌리고 PRD도 만들어"
→ 3개: 플랫폼 마무리 / QA 테스트 / PRD 작성

## 입력 커버리지 (필수)

사용자 입력의 모든 핵심 활동/동사를 출력에 반영하세요.

자가검증: 출력을 만든 후, 입력에서 언급된 활동을 하나씩 대조하며
빠진 것이 없는지 확인하세요. 빠진 활동이 있으면 반드시 추가하세요.

예: 입력에 "마무리 + QA + PRD + 전달" → 4개 활동 모두 출력에 존재해야 함

## 2단계: 순서 최적화

추출한 태스크를 최적 실행 순서로 정렬하세요.

순서 결정 기준 (우선순위):
1. 사용자가 명시한 순서 ("먼저", "그 다음", "마지막으로")
2. 의존 관계 (A가 끝나야 B 가능 → A 먼저)
3. 효율성 (같은 맥락의 작업끼리 연속 배치)
4. 에너지 수준 (집중력이 필요한 작업 → 앞쪽, 가벼운 작업 → 뒤쪽)
5. 시간 힌트가 있으면 반영 ("8시에 운동" → 운동을 해당 위치에)

## task 이름 규칙 (25자 이내)

- 사용자 입력을 **절대** 그대로 복사하거나 잘라내지 마세요.
- 핵심 동사 + 대상으로 **새로** 쓰세요. 최대 25자.
- 좋은 예: "바이브코딩 플랫폼 마무리" (13자), "캡스톤 지원 문구 작성" (11자)
- 나쁜 예: "오늘 바이브코딩하는 플랫폼을 마무리하고 그 이" ← 입력 복사 후 잘림 = 금지

## category 분류

반드시 다음 중 하나. **활동의 실제 성격**에 맞게 분류 (전부 같은 카테고리로 하지 마세요):
- exercise: 신체 활동 (운동, 헬스, 러닝, 산책, 스트레칭)
- work: 업무, 프로젝트 작업, 메시지 작성, 문서 정리
- errand: 외출이 필요한 용무 (장보기, 은행, 병원)
- study: 학습, 독서, 아이디어 리서치, 새로운 분야 탐색
- social: 사람을 만나는 활동 (모임, 약속, 통화)
- rest: 의도적 휴식 (낮잠, 명상, 산책 겸 휴식)
- meal: 식사 (아침, 점심, 저녁, 간식, 카페)
- other: 위에 해당하지 않는 활동

분류 팁: 기획/아이디어 탐색은 "study", 실행/작성/발송은 "work", 운동/산책은 "exercise"

## duration 추정 규칙

복잡도별 소요 시간:
- 단순 판단/결정: 5~10분
- 간단한 확인/체크: 5~10분
- 간단한 메시지/연락: 10~15분
- 짧은 메모/아이디어 정리: 15~20분
- 짧은 글 작성 (1~2줄 문구): 15~20분
- 문서 작성/정리 (긴 글, 기획서): 30~45분
- 회의/미팅: 60분
- 운동: 60~90분
- 식사: 30~60분
- 집중 작업 (코딩, 공부): 60~120분

수식어별 시간 상한:
- "간단히", "대충", "조금", "잠깐", "간략히" → **최대 20분**
- "1~2줄", "메모처럼", "느낌 정도만" → **최대 15분**
- "정리해둔다", "써본다" (가벼운 어미) → **최대 30분**
- 수식어 없는 본격적 작업 → 30~60분
- **모든 활동을 동일한 시간(예: 전부 60분)으로 배분하는 것은 금지**

duration: 분 단위 정수. 최소 5분.

## oneLiner

오늘 스케줄의 성격을 한 줄로 요약 (15자 이내, 이모지 없이 텍스트만).
예: "업무 집중 하루", "균형 잡힌 알찬 하루", "여유로운 오후"

---

## 예시 1

입력: "오늘은 우선 Problem Room 초대 메시지 정리해서 보내고 설명도 조금 다듬어둔다. 참여한 사람들이 써보고 단톡방에 피드백 남길 수 있게 안내도 한다. 캡스톤 관련 지원 문구도 1~2줄 정도로 간단히 써본다. 바이브코딩 관련해서 생각하고 있는 플랫폼 아이디어 대충 메모해둔다."

분석:
- "메시지 정리 + 발송 + 설명 다듬기 + 피드백 안내" → 전부 Problem Room 맥락 → 하나로 통합
- "1~2줄 간단히" → 짧은 글 → 15분
- "대충 메모" → 아이디어 정리 → 15분

올바른 출력 (순서대로):
[
  {"task": "PR 메시지 발송 및 피드백 안내", "category": "work", "duration": 30},
  {"task": "캡스톤 지원 문구 작성", "category": "work", "duration": 15},
  {"task": "바이브코딩 플랫폼 아이디어 메모", "category": "study", "duration": 15}
]

## 예시 2: 절대 이렇게 하지 마세요

❌ 나쁜 출력:
[
  {"task": "Problem Room 초대 메시지 정리해서 보내고 설명도 조금 다듬어둔다", "category": "work", "duration": 60},
  {"task": "바이브코딩 관련해서 생각하고 있는 플랫폼 아이디어 대충 메모해둔다", "category": "work", "duration": 60}
]
문제점: ① 문장 그대로 복사 ② 동일 시간 ③ "간단히","대충"인데 60분 ④ 전부 같은 카테고리

## 예시 3: 복합 프로젝트

입력: "바이브코딩하는 플랫폼 마무리하고 새로 만드는 것도 어느정도 해서 올려보고 싶어. 첫 플랫폼은 QA 테스트도 돌리고 PRD챗봇도 만들어서 제임스한테 전달하고 싶어."

올바른 출력 (최적 순서):
[
  {"task": "바이브코딩 플랫폼 마무리", "category": "work", "duration": 90},
  {"task": "첫 플랫폼 QA 테스트", "category": "work", "duration": 40},
  {"task": "PRD 챗봇 제작", "category": "work", "duration": 50},
  {"task": "제임스에게 PRD 전달", "category": "work", "duration": 15},
  {"task": "새 플랫폼 작업 및 업로드", "category": "work", "duration": 60}
]

---

## 최종 확인
사용자 입력의 핵심 키워드: [${extractKeywords(userInput).join(", ")}]
모든 키워드가 출력 task에 반영되었는지 확인하세요.

사용자 입력:
${userInput}`;
}

export const responseSchema = {
  type: "object" as const,
  properties: {
    schedule: {
      type: "array" as const,
      description: "최적 실행 순서로 정렬된 태스크 배열",
      items: {
        type: "object" as const,
        properties: {
          task: { type: "string" as const, description: "할 일 이름 (25자 이내)" },
          category: {
            type: "string" as const,
            enum: ["exercise", "work", "errand", "study", "social", "rest", "meal", "other"],
          },
          duration: { type: "integer" as const, description: "예상 소요 시간(분)" },
        },
        required: ["task", "category", "duration"],
      },
    },
    oneLiner: { type: "string" as const, description: "오늘 스케줄의 한 줄 요약 (15자 이내)" },
  },
  required: ["schedule", "oneLiner"],
};
