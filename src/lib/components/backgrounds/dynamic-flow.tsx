"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const DynamicFlowBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Aggressive, large contrasting shapes for Hero sections
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            <div className="absolute inset-0 opacity-50">
                <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg_at_50%_50%,_var(--tw-gradient-stops))] from-indigo-500/10 via-purple-500/10 to-indigo-500/10 blur-[100px]"
                />

                <motion.div
                    animate={{ x: [-100, 100, -100], scale: [1, 1.5, 1] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[20%] left-[20%] w-[40vw] h-[40vw] bg-cyan-500/20 rounded-full blur-[120px] mix-blend-screen"
                />
                <motion.div
                    animate={{ x: [100, -100, 100], scale: [1.5, 1, 1.5] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[20%] right-[20%] w-[40vw] h-[40vw] bg-pink-500/20 rounded-full blur-[120px] mix-blend-screen"
                />
            </div>
            {/* Noise Overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
