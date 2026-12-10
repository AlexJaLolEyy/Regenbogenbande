"use client";

import { Label, ListBox, Select as HSelect, cn } from "@heroui/react";
import React, { type Key, type ReactElement, type ReactNode } from "react";

type Selection = "all" | Set<Key>;

type SelectItemProps = {
  children?: ReactNode;
  textValue?: string;
  startContent?: ReactNode;
  key?: Key;
  value?: Key;
};

export function SelectItem(_props: SelectItemProps) {
  return null;
}
SelectItem.displayName = "SelectItem";

function isSelectItem(el: ReactNode): el is ReactElement<SelectItemProps> {
  return React.isValidElement(el) && (el.type as { displayName?: string }).displayName === "SelectItem";
}

type SelectProps<T> = {
  label?: string;
  placeholder?: string;
  selectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Selection) => void;
  selectionMode?: "single" | "multiple";
  isRequired?: boolean;
  isInvalid?: boolean;
  errorMessage?: string;
  classNames?: Record<string, string>;
  className?: string;
  items?: Iterable<T>;
  children?: ReactNode | ((item: T) => ReactNode);
  renderValue?: (items: { key: Key; textValue?: string }[]) => ReactNode;
  startContent?: ReactNode;
  disallowEmptySelection?: boolean;
  isMultiline?: boolean;
  "aria-label"?: string;
  variant?: string;
  labelPlacement?: string;
  size?: string;
  onChange?: (event: { target: { value: string } }) => void;
};

function keysToValue(selectionMode: "single" | "multiple" | undefined, keys: Iterable<Key> | undefined) {
  if (!keys) return selectionMode === "multiple" ? [] : null;
  const arr = Array.from(keys);
  if (selectionMode === "multiple") return arr;
  return arr[0] ?? null;
}

function valueToSelection(value: Key | Key[] | null): Set<Key> {
  if (value === null || value === undefined) return new Set();
  if (Array.isArray(value)) return new Set(value);
  return new Set([value]);
}

function renderItemsFromChildren(children: ReactNode, items?: Iterable<unknown>) {
  if (typeof children === "function" && items) {
    return Array.from(items).map((item) => {
      const node = (children as (item: unknown) => ReactNode)(item);
      if (!isSelectItem(node)) return null;
      const id = String(node.key ?? (item as { id?: string }).id);
      return (
        <ListBox.Item key={id} id={id} textValue={node.props.textValue}>
          {node.props.startContent}
          {node.props.children}
        </ListBox.Item>
      );
    });
  }

  return React.Children.map(children, (child) => {
    if (!isSelectItem(child)) return child;
    const id = String(child.key ?? child.props.textValue ?? "");
    return (
      <ListBox.Item key={id} id={id} textValue={child.props.textValue}>
        {child.props.startContent}
        {child.props.children}
      </ListBox.Item>
    );
  });
}

export function Select<T extends object = object>({
  label,
  placeholder,
  selectedKeys,
  onSelectionChange,
  selectionMode = "single",
  isRequired,
  isInvalid,
  classNames,
  className,
  children,
  items,
  renderValue,
  startContent,
  "aria-label": ariaLabel,
  variant: _variant,
  labelPlacement: _lp,
  size: _size,
  onChange: _onChange,
}: SelectProps<T>) {
  void _variant;
  void _lp;
  void _size;
  void _onChange;
  const value = keysToValue(selectionMode, selectedKeys);

  return (
    <HSelect
      aria-label={ariaLabel ?? label}
      className={cn("flex flex-col gap-1.5", className)}
      selectionMode={selectionMode}
      isRequired={isRequired}
      isInvalid={isInvalid}
      placeholder={placeholder}
      value={value as never}
      onChange={(next) => {
        if (next === null) {
          onSelectionChange?.(new Set());
          return;
        }
        if (Array.isArray(next)) {
          onSelectionChange?.(new Set(next));
        } else {
          onSelectionChange?.(valueToSelection(next));
        }
      }}
    >
      {label ? <Label className={classNames?.label}>{label}</Label> : null}
      <HSelect.Trigger className={cn(classNames?.trigger, "min-h-12")}>
        {startContent}
        <HSelect.Value className={classNames?.value}>
          {renderValue
            ? (((props: { selectedItems: unknown[] }) =>
                renderValue(
                  props.selectedItems.map((item) => {
                    const row = item as { key?: Key; id?: Key; textValue?: string };
                    return {
                      key: row.key ?? row.id ?? "",
                      textValue: row.textValue,
                    };
                  })
                )) as never)
            : undefined}
        </HSelect.Value>
        <HSelect.Indicator />
      </HSelect.Trigger>
      <HSelect.Popover>
        <ListBox>{renderItemsFromChildren(children as ReactNode, items)}</ListBox>
      </HSelect.Popover>
    </HSelect>
  );
}