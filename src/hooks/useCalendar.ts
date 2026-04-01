"use client";

import { useState, useCallback } from "react";

export function useCalendar() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());

  const goNextMonth = useCallback(() => {
    setCurrentMonth((prev) => {
      if (prev >= 11) {
        setCurrentYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  }, []);

  const goPrevMonth = useCallback(() => {
    setCurrentMonth((prev) => {
      if (prev <= 0) {
        setCurrentYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  }, []);

  return { currentYear, currentMonth, goNextMonth, goPrevMonth };
}
