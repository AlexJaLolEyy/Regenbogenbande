"use client";

import { Toast } from "@heroui/react";
import { ReactScanBoot } from "@/src/lib/components/perf/react-scan-boot";
import { WebVitals } from "@/src/lib/components/perf/web-vitals";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { QueryProvider } from "../lib/components/providers/query-client-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <WebVitals />
      <ReactScanBoot />
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </ThemeProvider>
      {/* The toast region renders toasts only; its children are a toast template, never the app. */}
      <Toast.Provider placement="bottom end" />
    </QueryProvider>
  );
}