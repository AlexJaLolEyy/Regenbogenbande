"use client";
import React from "react";
import { cn } from "@/src/lib/utils";

export const SideTintsBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Increased width ~30% and added color variety (Regenbogen hint)
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            <div className="absolute inset-0">
                {/* Left Tint (Pink/Purple/Blue) */}
                <div className="absolute top-0 left-0 w-[30%] h-full bg-gradient-to-r from-purple-600/15 via-pink-600/10 to-transparent blur-3xl opacity-60" />

                {/* Right Tint (Blue/Cyan/Green) */}
                <div className="absolute top-0 right-0 w-[30%] h-full bg-gradient-to-l from-blue-600/15 via-cyan-600/10 to-transparent blur-3xl opacity-60" />

                {/* Subtle Color Accents at corners to enhance 'rainbow' feel without overwhelming */}
                <div className="absolute bottom-0 left-0 w-[20%] h-[40%] bg-yellow-500/5 blur-[80px]" />
                <div className="absolute top-0 right-0 w-[20%] h-[40%] bg-green-500/5 blur-[80px]" />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
