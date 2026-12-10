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
  if (!enabled) return <>{children}</>;
  if (masonry) {
    return (
      <AnimatedMasonryItem delay={staggerDelay(index)} className={className}>
        {children}
      </AnimatedMasonryItem>
    );
  }
  return <AnimatedGridItem delay={staggerDelay(index)} className={className}>{children}</AnimatedGridItem>;
}