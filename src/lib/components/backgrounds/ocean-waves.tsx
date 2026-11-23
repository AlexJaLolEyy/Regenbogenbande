"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const OceanWavesBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    return (
        <div className={cn("relative flex flex-col h-full w-full bg-[#082f49] overflow-hidden", className)}>
            {/* Gradients */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0ea5e9] via-[#0284c7] to-[#0c4a6e]" />

            <div className="absolute inset-0 overflow-hidden">
                {/* Surface Light Rays */}
                <motion.div
                    animate={{ x: [-50, 50, -50], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[-20%] left-[-20%] w-[140%] h-[60%] bg-gradient-to-b from-white/30 to-transparent rotate-12 blur-3xl transform-gpu"
                />

                {/* Large Wavy Blobs */}
                <motion.div
                    animate={{ y: [0, -30, 0], scale: [1, 1.05, 1], rotate: [0, 5, 0] }}
                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[30%] -left-[10%] w-[80vw] h-[80vw] bg-[#38bdf8]/20 rounded-[40%] blur-[100px]"
                />
                <motion.div
                    animate={{ y: [0, -40, 0], scale: [1, 1.1, 1], rotate: [0, -5, 0] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[-10%] -right-[10%] w-[90vw] h-[90vw] bg-[#0284c7]/30 rounded-[45%] blur-[100px]"
                />

                {/* Rising Bubbles */}
                {Array.from({ length: 25 }).map((_, i) => {
                    const size = Math.random() * 15 + 5 + "px"; // Fixed size for both w and h
                    return (
                        <motion.div
                            key={i}
                            initial={{ y: "110vh", x: Math.random() * 100 + "vw" }}
                            animate={{ y: "-10vh" }}
                            transition={{
                                duration: Math.random() * 10 + 10,
                                repeat: Infinity,
                                delay: Math.random() * 20,
                                ease: "linear"
                            }}
                            className="absolute bg-white/20 rounded-full backdrop-blur-sm border border-white/30 shadow-[0_0_5px_rgba(255,255,255,0.3)]"
                            style={{
                                width: size,
                                height: size,
                            }}
                        />
                    );
                })}
            </div>

            {/* Texture */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
