"use client";

import { staggerDelay } from "@/src/lib/motion";
import { AnimatedGridItem, AnimatedMasonryItem } from "@/src/lib/components/motion/animated-grid-item";
import type { ReactNode } from "react";

export function ListStaggerItem({
  enabled,
  index,
  masonry,
  className,
  children,
}: {
  enabled: boolean;
  index: number;
  masonry?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const delay = enabled ? staggerDelay(index) : 0;
  if (masonry) {
    return (
      <AnimatedMasonryItem delay={delay} fromHidden={enabled} className={className}>
        {children}
      </AnimatedMasonryItem>
    );
  }
  return (
    <AnimatedGridItem delay={delay} fromHidden={enabled} className={className}>
      {children}
    </AnimatedGridItem>
  );
}