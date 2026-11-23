"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const StarryNightBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Generate static stars
    const smallStars = Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        delay: Math.random() * 5,
        duration: Math.random() * 2 + 2,
    }));

    const bigStars = Array.from({ length: 15 }).map((_, i) => ({
        id: i + 100,
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        delay: Math.random() * 5,
    }));

    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#020205] overflow-hidden", className)}>
            {/* Deep, dark gradient base */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#020205] via-[#050510] to-[#0a0a1a]" />

            <div className="absolute inset-0">
                {/* Small Stars (Twinkling) */}
                {smallStars.map(star => (
                    <motion.div
                        key={star.id}
                        animate={{ opacity: [0.2, 0.8, 0.2] }}
                        transition={{ duration: star.duration, repeat: Infinity, delay: star.delay, ease: "easeInOut" }}
                        className="absolute w-[2px] h-[2px] bg-white rounded-full shadow-[0_0_2px_rgba(255,255,255,0.8)]"
                        style={{ left: star.left, top: star.top }}
                    />
                ))}

                {/* Big Sparkly Stars */}
                {bigStars.map(star => (
                    <motion.div
                        key={star.id}
                        animate={{ opacity: [0.4, 1, 0.4], scale: [0.8, 1.2, 0.8] }}
                        transition={{ duration: 4, repeat: Infinity, delay: star.delay, ease: "easeInOut" }}
                        className="absolute w-1 h-1 bg-blue-100 rounded-full blur-[0.5px] shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                        style={{ left: star.left, top: star.top }}
                    />
                ))}
            </div>
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
