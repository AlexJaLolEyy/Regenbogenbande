"use client";

import { AccentAura } from "@/src/lib/components/backgrounds/accent-aura";
import { cn } from "@/src/lib/utils";
import { Menu } from "lucide-react";
import NextImage from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MainSidebar } from "./main-sidebar";
import { useSidebar } from "./sidebar-context";

export function AppShellChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { collapsed, setMobileOpen } = useSidebar();

  if (pathname === "/" || pathname.startsWith("/login")) return <>{children}</>;

  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 bg-shell" aria-hidden>
        <AccentAura className="opacity-40 mix-blend-multiply dark:opacity-25 dark:mix-blend-normal" />
      </div>

      <MainSidebar />

      <div
        style={{ "--sidebar-w": collapsed ? "72px" : "16rem" } as React.CSSProperties}
        className={cn("relative flex min-h-dvh flex-col transition-[padding] duration-200 ease-out md:pl-(--sidebar-w)")}
      >
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border/60 px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-xl p-1.5 text-muted-foreground hover:bg-foreground/[0.05]"
          >
            <Menu size={20} strokeWidth={1.75} />
          </button>
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <NextImage src="/rainbow.svg" alt="Regenbogenbande" width={24} height={24} className="shrink-0" />
            <span className="truncate text-sm font-semibold tracking-tight text-foreground">Regenbogenbande</span>
          </Link>
        </div>

        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col",
            "md:my-2 md:mr-2 md:h-[calc(100dvh-1rem)] md:max-h-[calc(100dvh-1rem)]",
            "md:overflow-hidden md:rounded-2xl md:border md:border-border/70 md:bg-background",
            "md:shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)]"
          )}
        >
          <div className="h-full min-h-0 overflow-y-auto">{children}</div>
        </div>
      </div>
    </>
  );
}