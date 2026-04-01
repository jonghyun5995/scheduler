"use client";

import { ReactNode, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, CalendarDays, User } from "lucide-react";

interface DashboardShellProps {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

export default function DashboardShell({ left, center, right }: DashboardShellProps) {
  const [mobileTab, setMobileTab] = useState<"schedule" | "pinned" | "profile">("schedule");

  return (
    <div className="min-h-dvh">
      {/* Desktop / Tablet: grid */}
      <div className="hidden lg:grid lg:grid-cols-[260px_1fr] xl:grid-cols-[280px_1fr_300px] min-h-dvh gap-6 p-6">
        <aside className="sticky top-0 h-dvh overflow-y-auto hide-scrollbar py-2">
          {left}
        </aside>
        <main className="min-w-0 py-2">
          {center}
        </main>
        <aside className="sticky top-0 h-dvh overflow-y-auto hide-scrollbar py-2 hidden xl:block">
          {right}
        </aside>
      </div>

      {/* Mobile: single column + bottom nav */}
      <div className="lg:hidden min-h-dvh pb-20">
        <div className="p-4">
          <AnimatePresence mode="wait">
            {mobileTab === "schedule" && (
              <motion.div
                key="schedule"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15 }}
              >
                {center}
              </motion.div>
            )}
            {mobileTab === "pinned" && (
              <motion.div
                key="pinned"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.15 }}
              >
                {left}
              </motion.div>
            )}
            {mobileTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15 }}
              >
                {right}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Nav */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-gray-200 bg-white/80 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-950/80">
          <button
            onClick={() => setMobileTab("pinned")}
            className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-colors ${
              mobileTab === "pinned" ? "text-amber-500" : "text-gray-400"
            }`}
          >
            <Bookmark className="h-5 w-5" />
            고정
          </button>
          <button
            onClick={() => setMobileTab("schedule")}
            className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-colors ${
              mobileTab === "schedule" ? "text-amber-500" : "text-gray-400"
            }`}
          >
            <CalendarDays className="h-5 w-5" />
            스케줄
          </button>
          <button
            onClick={() => setMobileTab("profile")}
            className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs transition-colors ${
              mobileTab === "profile" ? "text-amber-500" : "text-gray-400"
            }`}
          >
            <User className="h-5 w-5" />
            프로필
          </button>
        </nav>
      </div>
    </div>
  );
}
