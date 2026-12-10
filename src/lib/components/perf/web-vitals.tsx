"use client";

import { useReportWebVitals } from "next/web-vitals";
import { useCallback } from "react";

/** Logs Core Web Vitals to the console in development only. */
export function WebVitals() {
  const report = useCallback(
    (metric: { name: string; value: number; rating?: string; id: string }) => {
      if (process.env.NODE_ENV !== "development") return;
      const log = console.info.bind(console);
      log("[web-vitals]", metric.name, {
        value: Math.round(metric.value),
        rating: metric.rating,
        id: metric.id,
      });
    },
    []
  );

  useReportWebVitals(report);
  return null;
}