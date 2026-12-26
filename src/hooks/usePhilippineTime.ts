"use client";

import { useEffect, useState } from "react";

const PHT_FORMATTER = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

/**
 * Hydration-safe live Philippine Time (Asia/Manila, UTC+8) clock hook.
 * Always renders a deterministic placeholder on SSR before starting the 1s interval on mount.
 */
export function usePhilippineTime(): string {
  const [formatted, setFormatted] = useState<string>("--:--:-- PHT");

  useEffect(() => {
    const update = () => {
      setFormatted(`${PHT_FORMATTER.format(new Date())} PHT`);
    };

    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return formatted;
}
