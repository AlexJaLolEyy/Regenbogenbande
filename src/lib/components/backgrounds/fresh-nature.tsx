"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const FreshNatureBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // "Feeling": Calm, Fresh, Growth. Green/Emerald tones.
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#051c10] overflow-hidden", className)}>
            {/* Deep Forest Base */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#065f46]" />

            <div className="absolute inset-0 opacity-60">
                {/* Moving Leaves/Canopy Light */}
                <motion.div
                    animate={{ scale: [1, 1.2, 1], x: [0, 50, 0] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-[20%] left-[10%] w-[80vw] h-[80vw] bg-emerald-400/10 rounded-full blur-[150px]"
                />
                <motion.div
                    animate={{ scale: [1.2, 1, 1.2], x: [0, -30, 0] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[0%] right-[0%] w-[70vw] h-[70vw] bg-green-500/10 rounded-full blur-[150px]"
                />

                {/* Sunlight Ray Hint */}
                <div className="absolute top-0 right-0 w-[50%] h-[100%] bg-gradient-to-bl from-yellow-200/5 to-transparent blur-3xl opacity-40 mix-blend-overlay" />
            </div>

            {/* Organic Texture */}
            <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
