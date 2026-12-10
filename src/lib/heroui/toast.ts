"use client";

import { toast as heroToast, type HeroUIToastOptions } from "@heroui/react";
import type { ReactNode } from "react";

type ToastColor = "default" | "primary" | "secondary" | "success" | "warning" | "danger";

const variantMap: Record<ToastColor, HeroUIToastOptions["variant"] | undefined> = {
  default: undefined,
  primary: "accent",
  secondary: "accent",
  success: "success",
  warning: "warning",
  danger: "danger",
};

export function addToast(options: {
  title?: ReactNode;
  description?: ReactNode;
  color?: ToastColor;
  timeout?: number;
}) {
  const variant = variantMap[options.color ?? "default"];
  const message = options.title ?? options.description ?? "";
  const rest: HeroUIToastOptions = {
    description: options.title ? options.description : undefined,
    timeout: options.timeout,
    ...(variant ? { variant } : {}),
  };
  return heroToast(message, rest);
}