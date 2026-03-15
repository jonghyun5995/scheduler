"use client";

import { useState, useCallback } from "react";

interface InputAreaProps {
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

const MAX_LENGTH = 2000;

export default function InputArea({ onSubmit, isLoading }: InputAreaProps) {
  const [text, setText] = useState("");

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
          placeholder="할 일을 나열해 보세요. 시간은 AI가 잡아드릴게요!&#10;&#10;예: 운동 1시간, 팀 미팅 2시, 점심, 독서 30분"
          disabled={isLoading}
          rows={5}
          maxLength={MAX_LENGTH}
          className="w-full resize-none rounded-2xl border border-gray-200 bg-white px-5 py-4
                     text-base text-gray-900 placeholder-gray-400
                     transition-all duration-200
                     focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-100
                     disabled:cursor-not-allowed disabled:opacity-50
                     dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100
                     dark:placeholder-gray-500 dark:focus:border-gray-500 dark:focus:ring-gray-800"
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
        className="w-full rounded-2xl bg-gray-900 px-6 py-4
                   text-base font-semibold text-white
                   transition-all duration-200
                   hover:bg-gray-800 active:scale-[0.98]
                   disabled:cursor-not-allowed disabled:opacity-40
                   dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            스케줄 짜는 중...
          </span>
        ) : (
          "하루 스케줄 잡기"
        )}
      </button>
    </div>
  );
}
