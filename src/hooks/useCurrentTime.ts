"use client";

import { useState, useEffect } from "react";

export function useCurrentTime() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  const timeString = `${displayHours}:${minutes.toString().padStart(2, "0")}`;

  return { now, timeString, period, hours, minutes };
}
