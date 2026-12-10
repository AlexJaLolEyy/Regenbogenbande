"use client";

import { Dropdown as HDropdown } from "@heroui/react";
import React, { type ReactNode } from "react";

export function Dropdown({
  children,
  placement,
  classNames: _classNames,
}: {
  children: ReactNode;
  placement?: string;
  classNames?: Record<string, string>;
}) {
  void placement;
  void _classNames;
  return <HDropdown>{children}</HDropdown>;
}

export const DropdownTrigger = HDropdown.Trigger;
export const DropdownMenu = HDropdown.Menu;

export function DropdownItem({
  startContent,
  color,
  children,
  as: _as,
  href: _href,
  isReadOnly: _ro,
  closeOnSelect: _close,
  ...props
}: React.ComponentProps<typeof HDropdown.Item> & {
  startContent?: ReactNode;
  color?: string;
  as?: React.ElementType;
  href?: string;
  isReadOnly?: boolean;
  closeOnSelect?: boolean;
}) {
  void _ro;
  void _close;
  void color;
  void _as;
  void _href;
  return (
    <HDropdown.Item {...props}>
      <>
        {startContent}
        {children as ReactNode}
      </>
    </HDropdown.Item>
  );
}

export function DropdownSection({
  showDivider: _sd,
  title: _title,
  ...props
}: React.ComponentProps<typeof HDropdown.Section> & {
  showDivider?: boolean;
  title?: ReactNode;
}) {
  void _sd;
  void _title;
  return <HDropdown.Section {...props} />;
}