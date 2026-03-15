"use client";

import { motion } from "framer-motion";

export default function Skeleton() {
  return (
    <div className="space-y-0">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="relative flex items-stretch gap-4">
          <div className="flex flex-col items-center">
            <div className="h-3 w-3 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
            <div className="w-0.5 flex-1 bg-gray-100 dark:bg-gray-800" />
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="mb-3 flex-1 animate-pulse rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-gray-200 dark:bg-gray-700" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="h-3 w-48 rounded bg-gray-100 dark:bg-gray-800" />
              </div>
              <div className="h-5 w-12 rounded-full bg-gray-200 dark:bg-gray-700" />
            </div>
          </motion.div>
        </div>
      ))}
    </div>
  );
}
