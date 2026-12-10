"use client";

import { Toast } from "@/src/lib/heroui";
import { ReactScanBoot } from "@/src/lib/components/perf/react-scan-boot";
import { WebVitals } from "@/src/lib/components/perf/web-vitals";
import { ThemeProvider } from "next-themes";
import { QueryProvider } from "../lib/components/providers/query-client-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <WebVitals />
      <ReactScanBoot />
      <Toast.Provider placement="bottom end">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </Toast.Provider>
    </QueryProvider>
  );
}