"use client";

import { Slider as HSlider, type SliderRootProps } from "@heroui/react";

export function Slider({ size: _size, classNames, ...props }: SliderRootProps & { size?: string; classNames?: Record<string, string> }) {
  void _size;
  void classNames;
  return <HSlider {...props} />;
}