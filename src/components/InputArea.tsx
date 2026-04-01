"use client";

import { useCallback } from "react";
import { Loader2 } from "lucide-react";

interface InputAreaProps {
  onSubmit: (text: string) => void;
  isLoading: boolean;
  text: string;
  setText: (text: string) => void;
}

const MAX_LENGTH = 2000;

export default function InputArea({ onSubmit, isLoading, text, setText }: InputAreaProps) {
  const trimmed = text.trim();
  const canSubmit = trimmed.length > 0 && trimmed.length <= MAX_LENGTH && !isLoading;

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;
    onSubmit(trimmed);
  }, [canSubmit, trimmed, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <div className="w-full space-y-3">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={"할 일을 나열해 보세요. 시간은 AI가 잡아드릴게요!\n\n예: 운동 1시간, 팀 미팅 2시, 점심, 독서 30분"}
          disabled={isLoading}
          rows={4}
          maxLength={MAX_LENGTH}
          spellCheck={false}
          autoCorrect="off"
          autoComplete="off"
          className="w-full resize-none rounded-2xl border border-gray-200 bg-white px-5 py-4
                     text-base text-gray-900 placeholder-gray-400
                     transition-all duration-200
                     focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-100
                     disabled:cursor-not-allowed disabled:opacity-50
                     dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100
                     dark:placeholder-gray-500 dark:focus:border-amber-500 dark:focus:ring-amber-900/30"
        />
        <span
          className={`absolute bottom-3 right-4 text-xs transition-colors ${
            trimmed.length > MAX_LENGTH
              ? "text-red-500"
              : "text-gray-300 dark:text-gray-600"
          }`}
        >
          {trimmed.length > 0 && `${trimmed.length}/${MAX_LENGTH}`}
        </span>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full rounded-2xl bg-amber-500 px-6 py-4
                   text-base font-semibold text-white
                   transition-all duration-200
                   hover:bg-amber-600 active:scale-[0.98]
                   disabled:cursor-not-allowed disabled:opacity-40
                   dark:bg-amber-400 dark:text-gray-900 dark:hover:bg-amber-300"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            스케줄 짜는 중...
          </span>
        ) : (
          "하루 스케줄 잡기"
        )}
      </button>
    </div>
  );
}
