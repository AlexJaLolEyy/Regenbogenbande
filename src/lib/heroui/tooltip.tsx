"use client";

import { Tooltip as HTooltip } from "@heroui/react";
import type { ReactNode } from "react";

export function Tooltip({
  content,
  children,
  closeDelay,
  placement: _placement,
  isDisabled,
  delay: _delay,
  showArrow: _showArrow,
  color: _color,
  ...props
}: {
  content: ReactNode;
  children: ReactNode;
  closeDelay?: number;
  placement?: string;
  isDisabled?: boolean;
  delay?: number;
  showArrow?: boolean;
  color?: string;
}) {
  if (isDisabled) return <>{children}</>;
  return (
    <HTooltip delay={0} closeDelay={closeDelay} {...props}>
      <HTooltip.Trigger>{children}</HTooltip.Trigger>
      <HTooltip.Content>{content}</HTooltip.Content>
    </HTooltip>
  );
}