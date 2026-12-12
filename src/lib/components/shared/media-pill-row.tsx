"use client";

import { LAYOUT } from "@/src/lib/motion";
import { cn } from "@/src/lib/utils";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

export type MediaPillItem = {
  key: string;
  icon: LucideIcon;
  label: string;
  /** Tooltip, e.g. what the value means. */
  title?: string;
  tone?: "default" | "success";
};

/** Reserved slots before metadata pills appear (upload stages). */
export function MediaPillPlaceholderRow({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("flex min-h-8 flex-wrap items-center gap-2", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="h-8 w-24 rounded-full border border-dashed border-border" aria-hidden />
      ))}
    </div>
  );
}

/** Consistent row of icon pills used under previews (uploads and edits). */
export function MediaPillRow({ items, className, children }: { items: MediaPillItem[]; className?: string; children?: React.ReactNode }) {
  return (
    <motion.div layout transition={LAYOUT} className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.map(({ key, icon: Icon, label, title, tone = "default" }) => (
        <span
          key={key}
          title={title}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium",
            tone === "success"
              ? "border-success/30 bg-success/10 text-success"
              : "border-border bg-default text-foreground"
          )}
        >
          <Icon size={14} className={tone === "success" ? undefined : "text-muted-foreground"} />
          {label}
        </span>
      ))}
      {children}
    </motion.div>
  );
}