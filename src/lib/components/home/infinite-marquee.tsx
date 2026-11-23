"use client";

import { cn } from "@/src/lib/utils";
import React from "react";

interface MarqueeProps {
    className?: string;
    pauseOnHover?: boolean;
    children?: React.ReactNode;
    /** Seconds for one full loop. */
    duration?: number;
}

/**
 * Seamless marquee: one flex track rendering the children twice, translated by -50%.
 * Spacing comes from per-item padding so the seam matches the item spacing.
 * Static under reduced motion (see motion-reduce classes).
 */
export function Marquee({ className, pauseOnHover = false, children, duration = 40 }: MarqueeProps) {
    const items = React.Children.toArray(children);
    return (
        <div className={cn("group flex overflow-hidden select-none", className)}>
            <div
                className={cn(
                    "flex w-max shrink-0 animate-marquee motion-reduce:animate-none",
                    pauseOnHover && "group-hover:[animation-play-state:paused]"
                )}
                style={{ ["--duration" as string]: `${duration}s` }}
            >
                {[0, 1].map((copy) => (
                    <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
                        {items.map((item, i) => (
                            <div key={i} className="pr-14">{item}</div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
