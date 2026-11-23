"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const MysticTwilightBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // "Feeling": Magical, Dreamy, Royal. Purple/Violet/Pink tones.
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#1e1b2e] overflow-hidden", className)}>
            {/* Mystic Base */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#2e1065] via-[#4c1d95] to-[#1e1b2e]" />

            <div className="absolute inset-0 opacity-70">
                {/* Magic Swirls */}
                <motion.div
                    animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-[20%] -right-[20%] w-[80vw] h-[80vw] bg-fuchsia-600/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{ x: [0, -50, 0], scale: [1.2, 1, 1.2] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[0%] left-[10%] w-[60vw] h-[60vw] bg-violet-600/15 rounded-full blur-[120px]"
                />

                {/* Ethereal Glow */}
                <div className="absolute top-[30%] left-[30%] w-[40vw] h-[40vw] bg-indigo-500/10 blur-[100px] animate-pulse" />
            </div>

            {/* Stardust */}
            <div className="absolute inset-0 opacity-[0.15] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
