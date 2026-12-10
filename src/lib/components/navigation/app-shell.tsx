"use client";

import { Suspense } from "react";
import { AppShellChrome } from "./app-shell-chrome";
import { SidebarProvider } from "./sidebar-context";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Suspense fallback={<>{children}</>}>
        <AppShellChrome>{children}</AppShellChrome>
      </Suspense>
    </SidebarProvider>
  );
}