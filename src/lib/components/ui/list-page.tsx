"use client";

import type React from "react";
import type { LucideIcon } from "lucide-react";
import { ListPanel } from "./media-card";
import { PageHeader } from "./page-header";
import { PageShell } from "./page-shell";

/**
 * Shared layout for the video, picture and quote lists, so the order and sizing cannot drift:
 * filter bar, then title row with actions, then the content box, with pagination pinned to its bottom.
 * On desktop the page is exactly one viewport tall and only the content box scrolls.
 */
export function ListPage({
  filterBar,
  icon,
  title,
  subtitle,
  actions,
  scrollRef,
  scrollResetKey,
  pagination,
  children,
}: {
  filterBar: React.ReactNode;
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  scrollResetKey?: unknown;
  pagination?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <PageShell>
      {filterBar}
      <PageHeader icon={icon} title={title} subtitle={subtitle} actions={actions} />
      <ListPanel scrollRef={scrollRef} scrollResetKey={scrollResetKey} footer={pagination}>
        {children}
      </ListPanel>
    </PageShell>
  );
}
