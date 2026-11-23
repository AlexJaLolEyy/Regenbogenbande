"use client";
import React from "react";
import { cn } from "@/src/lib/utils";

export const CleanSlateBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Minimalist, high focus, almost solid but with texture
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            {/* Subtle Noise Texture */}
            <div className="absolute inset-0 opacity-[0.07] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            {/* Very faint bottom gradient */}
            <div className="absolute bottom-0 w-full h-[30%] bg-gradient-to-t from-zinc-900/50 to-transparent" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
