"use client";

import { Chip as HChip, type ChipRootProps } from "@heroui/react";

const variantMap: Record<string, ChipRootProps["variant"]> = {
  flat: "soft",
  bordered: "soft",
  dot: "primary",
  solid: "primary",
  faded: "secondary",
};

export function Chip({
  variant,
  color,
  ...props
}: Omit<ChipRootProps, "variant"> & { variant?: string; color?: string }) {
  const mapped = (variant && variantMap[variant]) ?? (variant as ChipRootProps["variant"]);
  return <HChip variant={mapped || undefined} color={color as ChipRootProps["color"]} {...props} />;
}