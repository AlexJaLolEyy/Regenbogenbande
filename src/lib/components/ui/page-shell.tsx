"use client";

import { cn } from "@/src/lib/utils";
import React from "react";

interface PageShellProps {
    children: React.ReactNode;
    /** "default" = fixed-height shell (lists manage their own scroll); "scroll" = normal page flow for detail and form pages. */
    variant?: "default" | "scroll";
    className?: string;
}

export const PageShell = ({ children, variant = "default", className }: PageShellProps) => {
    if (variant === "scroll") {
        return (
            <div className={cn("relative w-full bg-background text-foreground p-4 md:p-6", className)}>
                {children}
            </div>
        );
    }

    return (
        <div className={cn("flex h-full min-h-0 flex-col gap-4 p-4 md:p-6 bg-background text-foreground", className)}>
            {children}
        </div>
    );
};