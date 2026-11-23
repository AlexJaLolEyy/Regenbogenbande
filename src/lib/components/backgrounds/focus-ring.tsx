"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const FocusRingBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Subtle pulsing rings to suggest "Form inputs" area
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#050505] overflow-hidden", className)}>
            <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute w-[600px] h-[600px] bg-sky-900/10 rounded-full blur-[100px]"
                />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
