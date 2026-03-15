export function buildPrompt(userInput: string): string {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return `당신은 하루 일정을 계획하는 AI 스케줄러입니다.

현재 시간: ${currentTime}
사용자가 오늘 할 일을 자유롭게 입력했습니다. 이 내용을 분석해서 현실적인 하루 스케줄을 만들어주세요.

규칙:
1. 시간이 명시되지 않은 항목은 현재 시간 이후로 적절히 배분하세요.
2. "오전", "오후", "저녁" 같은 표현은 구체적 시간으로 변환하세요 (오전=09:00, 오후=14:00, 저녁=18:00).
3. 시간이 명시된 항목(예: "2시 미팅")은 그 시간을 존중하세요.
4. 각 활동 사이에 최소 10분 여유를 두세요.
5. 활동 시간이 겹치지 않게 배분하세요.
6. 현실적인 소요 시간을 추정하세요 (운동 60분, 식사 30분, 미팅 60분 등).
7. category는 반드시 exercise, work, errand, study, social, rest, meal, other 중 하나여야 합니다.
8. emoji는 해당 활동을 가장 잘 나타내는 이모지 1개를 선택하세요.
9. duration은 분 단위 정수입니다. 최소 5분.
10. summary의 totalMinutes는 모든 활동의 duration 합계, freeMinutes는 첫 활동부터 마지막 활동까지의 전체 시간에서 활동 시간을 뺀 여유 시간입니다.

사용자 입력:
${userInput}`;
}

export const responseSchema = {
  type: "object" as const,
  properties: {
    schedule: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          time: { type: "string" as const, description: "시작 시간 (HH:MM 형식)" },
          endTime: { type: "string" as const, description: "종료 시간 (HH:MM 형식)" },
          task: { type: "string" as const, description: "할 일 이름" },
          category: {
            type: "string" as const,
            enum: ["exercise", "work", "errand", "study", "social", "rest", "meal", "other"],
          },
          emoji: { type: "string" as const, description: "활동을 나타내는 이모지 1개" },
          duration: { type: "integer" as const, description: "소요 시간(분)" },
        },
        required: ["time", "endTime", "task", "category", "emoji", "duration"],
      },
    },
    summary: {
      type: "object" as const,
      properties: {
        totalMinutes: { type: "integer" as const, description: "총 활동 시간(분)" },
        freeMinutes: { type: "integer" as const, description: "여유 시간(분)" },
      },
      required: ["totalMinutes", "freeMinutes"],
    },
  },
  required: ["schedule", "summary"],
};
