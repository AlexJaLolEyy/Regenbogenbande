"use client";

import { useEffect } from "react";

/** Optional re-render overlay; enable with NEXT_PUBLIC_REACT_SCAN=1 in .env.local */
export function ReactScanBoot() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_REACT_SCAN !== "1") return;

    void import("react-scan").then(({ scan }) => {
      scan({ enabled: true, log: true });
    });
  }, []);

  return null;
}