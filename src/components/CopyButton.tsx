"use client";

import { useState, useCallback } from "react";
import { ScheduleItem } from "@/lib/types";
import { Check, ClipboardList } from "lucide-react";

interface CopyButtonProps {
  items: ScheduleItem[];
}

export default function CopyButton({ items }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const text = items
      .map((item) => `${item.time}~${item.endTime}  ${item.task}`)
      .join("\n");

    const fullText = `오늘의 스케줄\n\n${text}\n\n툭으로 만들었어 — tuk.day`;

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(fullText);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = fullText;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [items]);

  if (items.length === 0) return null;

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5
                 text-sm text-gray-500 transition-all duration-200
                 hover:border-amber-300 hover:text-amber-600
                 dark:border-gray-700 dark:text-gray-400 dark:hover:border-amber-600 dark:hover:text-amber-400"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          복사됨!
        </>
      ) : (
        <>
          <ClipboardList className="h-4 w-4" />
          텍스트 복사
        </>
      )}
    </button>
  );
}
