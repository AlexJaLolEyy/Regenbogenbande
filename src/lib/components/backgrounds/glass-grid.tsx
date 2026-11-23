"use client";
import React from "react";
import { cn } from "@/src/lib/utils";

export const GlassGridBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Technical, structured, good for dashboards
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#080808] overflow-hidden", className)}>
            {/* Subtle Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

            {/* Soft Glow Centers */}
            <div className="absolute inset-0">
                <div className="absolute top-[20%] left-[20%] w-[40vw] h-[40vw] bg-purple-900/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[20%] right-[20%] w-[30vw] h-[30vw] bg-blue-900/10 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
