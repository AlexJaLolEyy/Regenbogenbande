"use client";

import { cn } from "@heroui/react";
import React, { type Key, type ReactElement, type ReactNode } from "react";

type TabProps = { title?: ReactNode; children?: ReactNode; key?: Key };

export function Tab(_props: TabProps) {
  return null;
}

export function Tabs({
  selectedKey,
  onSelectionChange,
  children,
  classNames,
  variant,
  size,
  radius: _radius,
  ...rest
}: {
  selectedKey?: Key;
  onSelectionChange?: (key: Key) => void;
  children?: ReactNode;
  classNames?: { tabList?: string; tabContent?: string; cursor?: string };
  variant?: string;
  size?: string;
  radius?: string;
  "aria-label"?: string;
}) {
  void rest;
  const tabs = React.Children.toArray(children).filter(
    (c): c is ReactElement<TabProps> => React.isValidElement(c)
  );

  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex gap-1 rounded-xl p-1",
        variant === "bordered" && "border border-border",
        classNames?.tabList
      )}
      data-size={size}
    >
      {tabs.map((tab) => {
        const id = String(tab.key ?? "");
        const active = selectedKey === tab.key;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectionChange?.(tab.key as Key)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              classNames?.tabContent
            )}
          >
            {tab.props.title ?? tab.props.children}
          </button>
        );
      })}
    </div>
  );
}