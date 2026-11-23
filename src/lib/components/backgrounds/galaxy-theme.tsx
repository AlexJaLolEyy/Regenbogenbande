"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const GalaxyThemeBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    const stars = mounted ? Array.from({ length: 150 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        opacity: Math.random() * 0.9 + 0.1,
        size: Math.random() * 2 + (Math.random() > 0.95 ? 3 : 1) + "px", // occasional bigger stars
        animationDelay: Math.random() * 5 + "s"
    })) : [];

    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#05010a] overflow-hidden", className)}>
            {/* Deep Space Base */}
            <div className="absolute inset-0 bg-[#020105]" />

            {/* MASSIVE NEBULA CLOUDS - Aggressive Visibility */}
            <div className="absolute inset-0 overflow-hidden mix-blend-screen">
                {/* Pink/Purple Nebula Main Body */}
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0.8, 0.6] }}
                    transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[-20%] left-[-20%] w-[100vw] h-[100vh] bg-gradient-to-br from-fuchsia-900 via-purple-900 to-transparent blur-[80px] opacity-80"
                />
                {/* Blue/Cyan Nebula Overlay */}
                <motion.div
                    animate={{ x: [0, -50, 0], opacity: [0.5, 0.7, 0.5] }}
                    transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[-10%] right-[-10%] w-[90vw] h-[90vh] bg-gradient-to-tl from-blue-900 via-indigo-900 to-transparent blur-[100px] opacity-70"
                />
                {/* Bright Core Glow */}
                <div className="absolute top-[40%] left-[40%] w-[40vw] h-[40vw] bg-violet-500/30 blur-[120px]" />
            </div>

            {/* Dark Dust Lanes (Silhouette) */}
            <div className="absolute inset-0 opacity-40 mix-blend-multiply">
                <div className="absolute top-[30%] left-[-10%] w-[120%] h-[40%] bg-black blur-[60px] rotate-12" />
                <div className="absolute bottom-[20%] right-[-10%] w-[120%] h-[30%] bg-black blur-[50px] -rotate-6" />
            </div>

            {/* Star Field */}
            <div className="absolute inset-0">
                {stars.map(star => (
                    <motion.div
                        key={star.id}
                        animate={{ opacity: [star.opacity, 0.2, star.opacity] }}
                        transition={{ duration: Math.random() * 3 + 2, repeat: Infinity, delay: parseFloat(star.animationDelay), ease: "easeInOut" }}
                        className="absolute bg-white rounded-full shadow-[0_0_4px_rgba(255,255,255,0.9)]"
                        style={{
                            left: star.left,
                            top: star.top,
                            width: star.size,
                            height: star.size
                        }}
                    />
                ))}
            </div>

            {/* Planets (Subtle but present) */}
            <div className="absolute top-[10%] right-[15%] w-[100px] h-[100px] rounded-full bg-gradient-to-br from-amber-600 to-amber-900 opacity-80 shadow-[0_0_30px_rgba(217,119,6,0.5)] blur-[1px]" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
