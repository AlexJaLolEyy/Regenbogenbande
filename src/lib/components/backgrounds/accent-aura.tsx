"use client";

import { useReducedMotion } from "motion/react";
import { cn } from "@/src/lib/utils";

const GRAIN =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Accent-tinted moving background. Used ONLY on the landing page and login.
 * Colors come from --aura-1 / --aura-2 (see globals.css). Static when reduced motion is on.
 */
export function AccentAura({ className }: { className?: string }) {
    const reduce = useReducedMotion();
    const anim = (name: string, s: number) =>
        reduce ? undefined : { animation: `${name} ${s}s ease-in-out infinite` };

    return (
        <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
            <div className="absolute inset-0 opacity-[0.5] mix-blend-multiply dark:opacity-[0.35] dark:mix-blend-normal">
                <div
                    className="absolute -left-[10%] -top-[20%] h-[60vmax] w-[60vmax] rounded-full blur-3xl"
                    style={{ background: "radial-gradient(circle, var(--aura-1) 0%, transparent 65%)", ...anim("aura-drift-a", 48) }}
                />
                <div
                    className="absolute -right-[15%] top-[5%] h-[55vmax] w-[55vmax] rounded-full blur-3xl"
                    style={{ background: "radial-gradient(circle, var(--aura-2) 0%, transparent 65%)", ...anim("aura-drift-b", 56) }}
                />
                <div
                    className="absolute bottom-[-25%] left-[20%] h-[50vmax] w-[50vmax] rounded-full blur-3xl"
                    style={{ background: "radial-gradient(circle, var(--aura-1) 0%, transparent 65%)", ...anim("aura-drift-c", 42) }}
                />
            </div>
            <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: GRAIN }} />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent" />
        </div>
    );
}
