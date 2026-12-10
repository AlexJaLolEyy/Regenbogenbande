"use client";

import { Checkbox as HCheckbox, type CheckboxRootProps } from "@heroui/react";

export function Checkbox({
  isSelected,
  onValueChange,
  onChange,
  size: _size,
  classNames,
  ...props
}: CheckboxRootProps & {
  onValueChange?: (value: boolean) => void;
  size?: string;
  classNames?: Record<string, string>;
}) {
  void _size;
  void classNames;
  return (
    <HCheckbox
      isSelected={isSelected}
      onChange={(selected) => {
        onChange?.(selected);
        onValueChange?.(selected);
      }}
      {...props}
    />
  );
}