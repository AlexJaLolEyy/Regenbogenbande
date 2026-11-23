"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const VerticalFlowBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Vertical movement complements scrolling lists
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#050510] overflow-hidden", className)}>
            <div className="absolute inset-0">
                {/* Elongated shapes moving up */}
                <motion.div
                    animate={{ y: [0, -200, 0], opacity: [0.2, 0.4, 0.2] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[20%] left-[10%] w-[100px] h-[500px] bg-indigo-900/30 rounded-full blur-[80px]"
                />
                <motion.div
                    animate={{ y: [0, -300, 0], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[40%] right-[15%] w-[150px] h-[600px] bg-purple-900/20 rounded-full blur-[100px]"
                />
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
