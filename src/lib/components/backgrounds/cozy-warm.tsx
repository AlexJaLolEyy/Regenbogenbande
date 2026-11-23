"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const CozyWarmBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Warm, welcoming colors (Orange/Red/Soft Yellow)
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#1c0f0a] overflow-hidden", className)}>
            {/* Warm Ambient Base */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#1c0f0a] via-[#2a120e] to-[#0f0502]" />

            <div className="absolute inset-0 opacity-70">
                {/* Soft Moving Warm Blobs */}
                <motion.div
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 10, 0] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-[10%] left-[20%] w-[60vw] h-[60vw] bg-orange-600/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{ scale: [1.1, 1, 1.1], rotate: [0, -10, 0] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[10%] right-[10%] w-[50vw] h-[50vw] bg-rose-700/10 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{ opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[40%] left-[40%] w-[40vw] h-[40vw] bg-amber-500/10 rounded-full blur-[100px]"
                />
            </div>

            {/* Texture for Coziness */}
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
