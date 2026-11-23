"use client";
import React from "react";
import { cn } from "@/src/lib/utils";

export const CenterVignetteBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Focuses attention to the center (ideal for Detail Views)
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            <div className="absolute inset-0">
                {/* Center Glow */}
                <div className="absolute top-[50%] left-[50%] -translate-x-[50%] -translate-y-[50%] w-[80vh] h-[80vh] bg-indigo-900/10 rounded-full blur-[120px]" />
                {/* Dark Edges */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,#000000_100%)] opacity-80" />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
