"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const RainbowDotsBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Generate many small dots with full rainbow spectrum
    const dots = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        // Full Rainbow Cycle
        color: [
            'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500',
            'bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-pink-500'
        ][i % 8],
        size: Math.random() * 100 + 50 + "px", // 50px to 150px (smaller than large blobs)
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        duration: Math.random() * 15 + 10,
    }));

    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            <div className="absolute inset-0">
                {dots.map((dot) => (
                    <motion.div
                        key={dot.id}
                        animate={{
                            x: [0, Math.random() * 200 - 100, 0],
                            y: [0, Math.random() * 200 - 100, 0],
                            scale: [1, 1.2, 1],
                            opacity: [0.15, 0.3, 0.15]
                        }}
                        transition={{ duration: dot.duration, repeat: Infinity, ease: "easeInOut" }}
                        className={cn(
                            "absolute rounded-full blur-[40px] opacity-20 mix-blend-screen",
                            dot.color
                        )}
                        style={{
                            width: dot.size,
                            height: dot.size,
                            left: dot.left,
                            top: dot.top
                        }}
                    />
                ))}
            </div>
            {/* Noise Overlay to blend it nicely */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
