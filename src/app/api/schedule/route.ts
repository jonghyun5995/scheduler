import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildPrompt, responseSchema, BuildPromptOptions, extractKeywords, FixedScheduleInput } from "@/lib/prompt";
import { validateAndSanitize, validateInput, validateQuality, enforcePinnedItems } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateMockSchedule } from "@/lib/mock-schedule";
import { ScheduleItem, ScheduleResponse } from "@/lib/types";

const USE_MOCK = process.env.USE_MOCK === "true";
const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });
const SYSTEM_INSTRUCTION = "당신은 할 일 추출 및 순서 최적화 전문가입니다. 사용자의 자유 텍스트 입력에서 각각의 실행 단위(action)를 빠짐없이 분리하고, 최적의 실행 순서를 정합니다. 시간 배분은 하지 않습니다. 입력을 그대로 복사하거나 잘라내지 않고, 핵심 동사+대상으로 간결한 task 이름을 새로 작성합니다.";

interface ExtractionItem {
  task: string;
  category: string;
  duration: number;
}

interface ExtractionResponse {
  schedule: ExtractionItem[];
  oneLiner?: string;
}

/**
 * AI가 추출한 태스크 목록에 시간을 순차적으로 할당합니다.
 * 고정 일정(pinned items)을 피해서 배치합니다.
 */
function assignTimes(
  items: ExtractionItem[],
  startTime: string | undefined,
  pinnedItems?: FixedScheduleInput[],
): ScheduleItem[] {
  const BUFFER_MINUTES = 10;

  // 시작 시간 계산 (분 단위)
  const now = new Date();
  const defaultStart = now.getHours() * 60 + now.getMinutes();
  let cursor = defaultStart;
  if (startTime) {
    const [h, m] = startTime.split(":").map(Number);
    cursor = h * 60 + m;
  }

  // 고정 일정의 시간 범위 계산
  const pinnedRanges = (pinnedItems ?? []).map(p => {
    const [h, m] = p.time.split(":").map(Number);
    const startMin = h * 60 + m;
    const endMin = startMin + (p.duration || 60);
    return { startMin, endMin };
  }).sort((a, b) => a.startMin - b.startMin);

  // 고정 일정과 겹치는지 확인하고 겹치면 건너뛰기
  function skipPinnedConflicts(start: number, duration: number): number {
    let pos = start;
    for (const range of pinnedRanges) {
      const end = pos + duration;
      // 겹치는 경우: 고정 일정 종료 시간 + 버퍼로 이동
      if (!(end <= range.startMin || pos >= range.endMin)) {
        pos = range.endMin + BUFFER_MINUTES;
      }
    }
    return pos;
  }

  const schedule: ScheduleItem[] = items.map((item, index) => {
    // 고정 일정과 겹치지 않는 위치 찾기
    cursor = skipPinnedConflicts(cursor, item.duration);

    const startH = Math.floor(cursor / 60);
    const startM = cursor % 60;
    const endMin = cursor + item.duration;
    const endH = Math.floor(endMin / 60);
    const endM = endMin % 60;

    const time = `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`;
    const endTime = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;

    cursor = endMin + BUFFER_MINUTES;

    return {
      id: `item-${index}-${Date.now()}`,
      time,
      endTime,
      task: item.task,
      category: item.category as ScheduleItem["category"],
      duration: Math.max(5, item.duration),
    };
  });

  return schedule;
}

/**
 * AI 추출 결과를 ScheduleResponse로 변환합니다.
 */
function buildScheduleResponse(
  extraction: ExtractionResponse,
  options: BuildPromptOptions | undefined,
  availableMinutes?: number,
): ScheduleResponse {
  const schedule = assignTimes(
    extraction.schedule,
    options?.startTime,
    options?.pinnedItems,
  );

  // 고정 일정 삽입
  const finalSchedule = options?.pinnedItems?.length
    ? enforcePinnedItems(schedule, options.pinnedItems)
    : schedule;

  const totalMinutes = finalSchedule.reduce((s, i) => s + i.duration, 0);
  const freeMinutes = availableMinutes
    ? Math.max(0, availableMinutes - totalMinutes)
    : 0;

  return {
    schedule: finalSchedule,
    summary: {
      totalMinutes,
      freeMinutes,
      ...(extraction.oneLiner && { oneLiner: extraction.oneLiner }),
    },
  };
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 1분 후 다시 시도해주세요.", code: "RATE_LIMIT" },
      { status: 429 }
    );
  }

  let body: { text?: string; promptOptions?: BuildPromptOptions; availableMinutes?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "잘못된 요청 형식입니다.", code: "INVALID_BODY" },
      { status: 400 }
    );
  }

  const inputError = validateInput(body.text ?? "");
  if (inputError) {
    return NextResponse.json(
      { error: inputError, code: "INVALID_INPUT" },
      { status: 400 }
    );
  }

  const inputLength = body.text!.length;

  if (USE_MOCK) {
    console.log("[Schedule] mock", { inputLength });
    await new Promise((r) => setTimeout(r, 1000));
    const mock = generateMockSchedule(body.text!, undefined, body.promptOptions?.startTime);
    const validated = validateAndSanitize(mock);
    if (body.promptOptions?.pinnedItems?.length) {
      validated.schedule = enforcePinnedItems(validated.schedule, body.promptOptions.pinnedItems);
    }
    return NextResponse.json(validated);
  }

  const prompt = buildPrompt(body.text!, body.promptOptions);
  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];

  for (const model of models) {
    let attempts = 0;
    const maxAttempts = 2;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        console.log(`[Schedule API] Trying model: ${model}, attempt: ${attempts}`);
        const response = await genai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.1,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error("Empty response from Gemini");
        }

        const extraction: ExtractionResponse = JSON.parse(text);
        if (!extraction.schedule?.length) {
          throw new Error("Empty schedule: AI could not parse tasks");
        }

        // AI 추출 결과 → 시간 할당 → ScheduleResponse 변환
        const result = buildScheduleResponse(extraction, body.promptOptions, body.availableMinutes);

        // 품질 검증
        const warnings = validateQuality(result.schedule, {
          availableMinutes: body.availableMinutes,
          inputLength: body.text!.length,
          inputText: body.text!,
        });
        console.log("[Schedule] result", {
          mode: "ai", model, inputLength,
          items: result.schedule.length,
          totalMin: result.summary.totalMinutes,
          warnings: warnings.length,
          warningTypes: warnings.map(w => w.type),
        });

        const hasCriticalWarning = warnings.some(w =>
          ["too_few_items", "input_coverage", "raw_copy", "duplicate_task"].includes(w.type)
        );
        if ((warnings.length >= 3 || hasCriticalWarning) && attempts === 1) {
          const warningDesc = warnings.map(w => w.description).join(", ");
          console.log(`[Schedule API] Quality warnings (${warnings.length}): ${warningDesc} — retrying`);

          const keywords = extractKeywords(body.text!);
          const outputText = result.schedule.map(i => i.task).join(" ");
          const missingKeywords = keywords.filter(kw => !outputText.includes(kw));
          const missingSection = missingKeywords.length > 0
            ? `\n\n누락된 키워드: [${missingKeywords.join(", ")}]\n이 키워드들이 반영된 별도 태스크를 반드시 생성하세요.`
            : "";

          try {
            const retryResponse = await genai.models.generateContent({
              model,
              contents: prompt + `\n\n[주의] 이전 출력에서 다음 문제가 발견되었습니다: ${warningDesc}.\n입력에 언급된 각 활동을 별도 태스크로 분리하세요. 입력을 그대로 복사하지 말고 핵심 동사+대상으로 새로 작성하세요.${missingSection}`,
              config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema,
                temperature: 0.2,
              },
            });

            const retryText = retryResponse.text;
            if (retryText) {
              const retryExtraction: ExtractionResponse = JSON.parse(retryText);
              if (retryExtraction.schedule?.length) {
                const retryResult = buildScheduleResponse(retryExtraction, body.promptOptions, body.availableMinutes);
                const retryWarnings = validateQuality(retryResult.schedule, {
                  availableMinutes: body.availableMinutes,
                  inputLength: body.text!.length,
                  inputText: body.text!,
                });
                if (retryWarnings.length < warnings.length) {
                  return NextResponse.json(retryResult);
                }
                const retryHasCritical = retryWarnings.some(w =>
                  ["too_few_items", "input_coverage"].includes(w.type)
                );
                if (retryHasCritical) {
                  console.log(`[Schedule API] Retry still has critical warnings, trying next model`);
                  break;
                }
              }
            }
          } catch (retryError) {
            console.warn(`[Schedule API] Quality retry failed:`, (retryError as Error).message?.substring(0, 100));
          }
        }

        return NextResponse.json(result);
      } catch (error: unknown) {
        const err = error as { status?: number; message?: string };
        console.error(`[Schedule API] ${model} attempt ${attempts} failed:`, err.status, err.message?.substring(0, 200));

        if (err.status === 429) {
          if (attempts < maxAttempts) {
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }
          break;
        }

        if (err.status === 401 || err.status === 403) {
          return NextResponse.json(
            { error: "서비스 점검 중입니다. 잠시 후 다시 시도해주세요.", code: "AUTH_ERROR" },
            { status: 503 }
          );
        }

        if (err.message?.includes("SAFETY") || err.message?.includes("blocked")) {
          return NextResponse.json(
            { error: "입력 내용을 변경해 주세요.", code: "SAFETY_BLOCKED" },
            { status: 400 }
          );
        }

        if (err.message?.includes("Empty response") || err.message?.includes("Invalid response") || err.message?.includes("Empty schedule")) {
          return NextResponse.json(
            { error: "일정을 파악할 수 없어요. 할 일을 다시 작성해 주세요.", code: "PARSE_ERROR" },
            { status: 422 }
          );
        }

        if (attempts < maxAttempts) {
          await new Promise((r) => setTimeout(r, 1000));
          continue;
        }
        break;
      }
    }
  }

  return NextResponse.json(
    { error: "AI 서비스 요청이 많습니다. 잠시 후 다시 시도해주세요.", code: "GEMINI_RATE_LIMIT" },
    { status: 503 }
  );
}
