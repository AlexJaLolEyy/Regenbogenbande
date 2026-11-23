"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const OceanDepthsBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // "Feeling": Deep, Calm, Vast. Navy/Blue/Cyan tones.
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#020617] overflow-hidden", className)}>
            {/* Ocean Base */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a] via-[#1e3a8a] to-[#020617]" />

            <div className="absolute inset-0 opacity-60">
                {/* Caustics / Water movement simulation */}
                <motion.div
                    animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.05, 1] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[-10%] left-[20%] w-[100vw] h-[60vh] bg-cyan-500/10 rounded-full blur-[120px]"
                />

                <motion.div
                    animate={{ y: [0, -50, 0], opacity: [0.1, 0.3, 0.1] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[-20%] left-[10%] w-[80vw] h-[80vw] bg-blue-600/20 rounded-full blur-[150px]"
                />

                {/* Deep Trench Darkness */}
                <div className="absolute bottom-0 w-full h-[40%] bg-gradient-to-t from-black/80 to-transparent" />
            </div>

            {/* Bubbles / Particles (Subtle) */}
            <div className="absolute inset-0 opacity-30">
                {Array.from({ length: 20 }).map((_, i) => (
                    <motion.div
                        key={i}
                        animate={{ y: [-20, -100] }}
                        transition={{ duration: Math.random() * 10 + 10, repeat: Infinity, ease: "linear" }}
                        className="absolute bg-white/20 rounded-full w-1 h-1"
                        style={{ left: Math.random() * 100 + '%', top: Math.random() * 100 + '%' }}
                    />
                ))}
            </div>

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
