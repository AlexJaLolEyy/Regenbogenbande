"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const OrbitalBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Slow rotating elements behind content
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#0a0a0a] overflow-hidden", className)}>
            <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    className="w-[100vh] h-[100vh] rounded-full border-[2px] border-white/5 border-dashed"
                />
                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                    className="absolute w-[70vh] h-[70vh] rounded-full border-[1px] border-white/10"
                />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
