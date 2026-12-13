"use client";

import { Avatar } from "@heroui/react";
import type { ComponentProps } from "react";

type UserAvatarProps = {
    src?: string;
    name?: string;
    className?: string;
    size?: ComponentProps<typeof Avatar>["size"];
    title?: string;
    alt?: string;
};

/**
 * HeroUI Avatar that works with third-party profile images (Google, Discord, ...).
 * Those hosts often reject requests that carry a referrer, so we drop it.
 */
export function UserAvatar({ src, name, className, size, title, alt }: UserAvatarProps) {
    const initials = name
        ?.split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2);
    return (
        <Avatar className={className} size={size} title={title}>
            {src ? <Avatar.Image src={src} alt={alt ?? name} referrerPolicy="no-referrer" /> : null}
            <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar>
    );
}
