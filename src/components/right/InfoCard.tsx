"use client";

import { ArrowRight } from "lucide-react";

export default function InfoCard() {
  return (
    <div className="overflow-hidden rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 p-5 text-white shadow-md">
      <button className="absolute right-3 top-3 text-white/60 hover:text-white">
      </button>
      <h3 className="text-lg font-bold leading-snug">
        툭으로 하루를
        <br />
        스마트하게
      </h3>
      <p className="mt-2 text-sm text-white/80">
        할 일을 던지면 AI가 최적의 스케줄을 짜드려요.
      </p>
      <div className="mt-4 flex justify-end">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30">
          <ArrowRight className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
