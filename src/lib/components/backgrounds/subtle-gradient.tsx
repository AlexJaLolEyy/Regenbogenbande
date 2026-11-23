"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const SubtleGradientBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Cleaner, more subtle colors for reading (Lists/Views)
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#050505] overflow-hidden", className)}>
            <div className="absolute inset-0">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#0a0a1a] to-zinc-950 opacity-80" />

                <motion.div
                    animate={{ opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[-20%] left-[-10%] w-[80vw] h-[80vw] bg-indigo-900/10 rounded-full blur-[150px]"
                />
                <motion.div
                    animate={{ opacity: [0.1, 0.15, 0.1], y: [0, 50, 0] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] bg-blue-900/10 rounded-full blur-[150px]"
                />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
