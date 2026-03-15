import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildPrompt, responseSchema } from "@/lib/prompt";
import { validateAndSanitize, validateInput } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";

const USE_MOCK = process.env.USE_MOCK === "true";
const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });

function generateMockSchedule(text: string) {
  const tasks = text.split(/[,，\n.·]/).map(t => t.trim()).filter(Boolean);
  const categories = ["exercise", "work", "errand", "study", "social", "rest", "meal", "other"] as const;
  const emojiMap: Record<string, string> = {
    운동: "🏋️", 헬스: "💪", 러닝: "🏃", 산책: "🚶",
    미팅: "💼", 회의: "📋", 업무: "💻", 일: "🖥️",
    점심: "🍚", 저녁: "🍽️", 아침: "🥐", 식사: "🍴", 밥: "🍚", 커피: "☕",
    독서: "📖", 책: "📚", 공부: "✏️", 스터디: "📝",
    장보기: "🛒", 마트: "🏪", 쇼핑: "🛍️",
    휴식: "😴", 낮잠: "💤",
  };
  const catMap: Record<string, typeof categories[number]> = {
    운동: "exercise", 헬스: "exercise", 러닝: "exercise", 산책: "exercise",
    미팅: "work", 회의: "work", 업무: "work", 일: "work",
    점심: "meal", 저녁: "meal", 아침: "meal", 식사: "meal", 밥: "meal", 커피: "meal",
    독서: "study", 책: "study", 공부: "study", 스터디: "study",
    장보기: "errand", 마트: "errand", 쇼핑: "errand",
    휴식: "rest", 낮잠: "rest",
  };

  let hour = new Date().getHours();
  if (hour < 7) hour = 9;

  const schedule = tasks.map((task, i) => {
    const key = Object.keys(emojiMap).find(k => task.includes(k));
    const startH = Math.min(23, hour + i);
    const duration = task.includes("미팅") || task.includes("운동") ? 60 : 30;
    const endM = (startH * 60) + duration;
    return {
      time: `${String(startH).padStart(2, "0")}:00`,
      endTime: `${String(Math.floor(endM / 60)).padStart(2, "0")}:${String(endM % 60).padStart(2, "0")}`,
      task,
      category: (key ? catMap[key] : categories[i % categories.length]) ?? "other",
      emoji: (key ? emojiMap[key] : "📌") ?? "📌",
      duration,
    };
  });

  const totalMinutes = schedule.reduce((s, i) => s + i.duration, 0);
  return {
    schedule,
    summary: { totalMinutes, freeMinutes: Math.max(0, 480 - totalMinutes) },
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

  let body: { text?: string };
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

  if (USE_MOCK) {
    console.log("[Schedule API] Using mock mode");
    await new Promise((r) => setTimeout(r, 1000));
    const mock = generateMockSchedule(body.text!);
    const validated = validateAndSanitize(mock);
    return NextResponse.json(validated);
  }

  const prompt = buildPrompt(body.text!);

  const models = ["gemini-2.0-flash", "gemini-1.5-flash"];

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
            responseMimeType: "application/json",
            responseSchema,
            temperature: 0.7,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error("Empty response from Gemini");
        }

        const parsed = JSON.parse(text);
        const validated = validateAndSanitize(parsed);

        return NextResponse.json(validated);
      } catch (error: unknown) {
        const err = error as { status?: number; message?: string };
        console.error(`[Schedule API] ${model} attempt ${attempts} failed:`, err.status, err.message?.substring(0, 200));

        if (err.status === 429) {
          if (attempts < maxAttempts) {
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }
          // 이 모델 할당량 초과 → 다음 모델 시도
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
