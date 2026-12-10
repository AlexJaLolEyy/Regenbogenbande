"use client";

import { Avatar as HAvatar } from "@heroui/react";
import type { ComponentProps } from "react";

type V2AvatarProps = {
  src?: string;
  name?: string;
  showFallback?: boolean;
  className?: string;
  size?: ComponentProps<typeof HAvatar>["size"];
  color?: ComponentProps<typeof HAvatar>["color"];
  title?: string;
  alt?: string;
  imgProps?: ComponentProps<"img">;
};

export function Avatar({ src, name, className, size, color, title, alt, imgProps }: V2AvatarProps) {
  const initials = name
    ?.split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
  return (
    <HAvatar className={className} size={size} color={color} title={title}>
      {src ? <HAvatar.Image src={src} alt={alt ?? name} {...imgProps} /> : null}
      <HAvatar.Fallback>{initials}</HAvatar.Fallback>
    </HAvatar>
  );
}