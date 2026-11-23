"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/src/lib/utils";

export const ManyDotsBackground = ({ className, children }: React.HTMLProps<HTMLDivElement>) => {
    // Generate many dots with random positions/colors
    const dots = Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        color: ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-pink-500'][i % 6],
        size: Math.random() * 20 + 10 + "vw", // 10vw to 30vw
        left: Math.random() * 100 + "%",
        top: Math.random() * 100 + "%",
        duration: Math.random() * 10 + 10,
    }));

    return (
        <div className={cn("relative flex flex-col h-full w-full bg-zinc-950 overflow-hidden", className)}>
            <div className="absolute inset-0">
                {dots.map((dot) => (
                    <motion.div
                        key={dot.id}
                        animate={{
                            x: [0, Math.random() * 100 - 50, 0],
                            y: [0, Math.random() * 100 - 50, 0],
                            scale: [1, 1.2, 1]
                        }}
                        transition={{ duration: dot.duration, repeat: Infinity, ease: "easeInOut" }}
                        className={cn(
                            "absolute rounded-full blur-[80px] opacity-20",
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
            <div className="relative z-10 w-full h-full">{children}</div>
        </div>
    );
};
