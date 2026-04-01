"use client";

import { MOCK_USER } from "@/lib/mock-data";

export default function UserProfile() {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-lg font-bold text-amber-600">
          {MOCK_USER.name[0]}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{MOCK_USER.name}</p>
          <button className="text-xs text-amber-500 hover:text-amber-600">내 설정</button>
        </div>
      </div>
    </div>
  );
}
